import express from "express";
import pool from "../config/database.js";
import { requireAdmin } from "../middleware/authMiddleware.js";

const router = express.Router();
const categories = new Set(["quiz", "knowledge", "horror"]);
const difficulties = new Set(["easy", "medium", "hard"]);
const statuses = new Set(["pending", "reviewing", "rejected"]);

const requireLogin = (req, res, next) => {
  if (!req.session?.user) {
    return res.status(401).json({ success: false, message: "로그인이 필요합니다." });
  }
  return next();
};

const normalizeItem = (item) => {
  const category = typeof item?.category === "string" ? item.category.trim() : "";
  const title = typeof item?.title === "string" ? item.title.trim() : "";
  const question = typeof item?.question === "string" ? item.question.trim() : "";
  const answer = typeof item?.answer === "string" ? item.answer.trim() : "";
  const difficulty = typeof item?.difficulty === "string" ? item.difficulty.trim() : "easy";

  if (!categories.has(category) || !question || !answer) return null;
  if (category === "horror" && !title) return null;
  if (category === "knowledge" && !difficulties.has(difficulty)) return null;

  return {
    category,
    title: category === "horror" ? title : null,
    question,
    answer,
    difficulty: category === "knowledge" ? difficulty : null,
  };
};

router.post("/", requireLogin, async (req, res) => {
  const rawItems = Array.isArray(req.body?.items) ? req.body.items : [];
  if (rawItems.length === 0 || rawItems.length > 10) {
    return res.status(400).json({ success: false, message: "문제는 1개에서 10개까지 요청할 수 있습니다." });
  }

  const items = rawItems.map(normalizeItem);
  if (items.some((item) => !item)) {
    return res.status(400).json({ success: false, message: "필수 항목과 카테고리를 확인해주세요." });
  }

  const client = await pool.connect();
  try {
    await client.query("BEGIN");
    const batch = await client.query(
      "INSERT INTO quiz_request_batches (user_id) VALUES ($1) RETURNING id, created_at",
      [req.session.user.id],
    );

    const createdItems = [];
    for (const item of items) {
      const result = await client.query(
        `INSERT INTO quiz_request_items
          (request_id, category, title, question, answer, difficulty)
         VALUES ($1, $2, $3, $4, $5, $6)
         RETURNING id, category, title, question, answer, difficulty, status, created_at`,
        [batch.rows[0].id, item.category, item.title, item.question, item.answer, item.difficulty],
      );
      createdItems.push(result.rows[0]);
    }

    await client.query("COMMIT");
    return res.status(201).json({ success: true, request: batch.rows[0], items: createdItems });
  } catch (error) {
    await client.query("ROLLBACK");
    console.error("\uD034\uC988 등록 요청 저장 실패", error);
    return res.status(500).json({ success: false, message: "\uD034\uC988 등록 요청 저장에 실패했습니다." });
  } finally {
    client.release();
  }
});

router.get("/my", requireLogin, async (req, res) => {
  try {
    const result = await pool.query(
      `SELECT i.id, i.request_id, i.category, i.title, i.question, i.answer,
              i.difficulty, i.status, i.admin_note, i.created_at, i.updated_at,
              i.registered_at, b.created_at AS requested_at
       FROM quiz_request_items i
       JOIN quiz_request_batches b ON b.id = i.request_id
       WHERE b.user_id = $1
       ORDER BY b.created_at DESC, i.id ASC`,
      [req.session.user.id],
    );
    return res.json({ success: true, items: result.rows });
  } catch (error) {
    console.error("나의 \uD034\uC988 요청 조회 실패", error);
    return res.status(500).json({ success: false, message: "요청 내역을 불러오지 못했습니다." });
  }
});

router.get("/admin", requireLogin, requireAdmin, async (req, res) => {
  try {
    const result = await pool.query(
      `SELECT i.id, i.request_id, i.category, i.title, i.question, i.answer,
              i.difficulty, i.status, i.admin_note, i.created_at, i.updated_at,
              i.registered_at, i.registered_quiz_id, b.created_at AS requested_at,
              u.user_id, u.user_nick, u.email
       FROM quiz_request_items i
       JOIN quiz_request_batches b ON b.id = i.request_id
       JOIN users u ON u.id = b.user_id
       ORDER BY b.created_at DESC, i.id ASC`,
    );
    return res.json({ success: true, items: result.rows });
  } catch (error) {
    console.error("관리자 \uD034\uC988 요청 조회 실패", error);
    return res.status(500).json({ success: false, message: "요청 목록을 불러오지 못했습니다." });
  }
});

router.patch("/admin/:id/status", requireLogin, requireAdmin, async (req, res) => {
  const { id } = req.params;
  const { status, admin_note: rawNote } = req.body;
  const adminNote = typeof rawNote === "string" ? rawNote.trim() : null;

  if (!statuses.has(status)) {
    return res.status(400).json({ success: false, message: "상태값을 확인해주세요." });
  }

  try {
    const result = await pool.query(
      `UPDATE quiz_request_items
       SET status = $1, admin_note = $2, updated_at = NOW()
       WHERE id = $3
       RETURNING id, status, admin_note, updated_at`,
      [status, adminNote || null, id],
    );
    if (result.rowCount === 0) return res.status(404).json({ success: false, message: "요청을 찾을 수 없습니다." });
    return res.json({ success: true, item: result.rows[0] });
  } catch (error) {
    console.error("\uD034\uC988 요청 상태 변경 실패", error);
    return res.status(500).json({ success: false, message: "상태 변경에 실패했습니다." });
  }
});

router.post("/admin/:id/register", requireLogin, requireAdmin, async (req, res) => {
  const { id } = req.params;
  const client = await pool.connect();

  try {
    await client.query("BEGIN");
    const requestResult = await client.query(
      "SELECT * FROM quiz_request_items WHERE id = $1 FOR UPDATE",
      [id],
    );
    if (requestResult.rowCount === 0) {
      await client.query("ROLLBACK");
      return res.status(404).json({ success: false, message: "요청을 찾을 수 없습니다." });
    }

    const item = requestResult.rows[0];
    if (item.status === "completed") {
      await client.query("ROLLBACK");
      return res.status(409).json({ success: false, message: "이미 등록된 요청입니다." });
    }

    let inserted;
    if (item.category === "horror") {
      inserted = await client.query(
        "INSERT INTO horror (title, problem, answer) VALUES ($1, $2, $3) RETURNING id",
        [item.title, item.question, item.answer],
      );
    } else if (item.category === "knowledge") {
      inserted = await client.query(
        "INSERT INTO common_sense (question, answer, difficulty) VALUES ($1, $2, $3) RETURNING id",
        [item.question, item.answer, item.difficulty || "easy"],
      );
    } else {
      inserted = await client.query(
        "INSERT INTO quiz (question, answer) VALUES ($1, $2) RETURNING id",
        [item.question, item.answer],
      );
    }

    const updated = await client.query(
      `UPDATE quiz_request_items
       SET status = 'completed', registered_quiz_id = $1,
           registered_at = NOW(), updated_at = NOW()
       WHERE id = $2
       RETURNING id, status, registered_quiz_id, registered_at`,
      [inserted.rows[0].id, id],
    );
    await client.query("COMMIT");
    return res.json({ success: true, item: updated.rows[0] });
  } catch (error) {
    await client.query("ROLLBACK");
    console.error("요청 \uD034\uC988 실제 등록 실패", error);
    return res.status(500).json({ success: false, message: "\uD034\uC988 등록에 실패했습니다." });
  } finally {
    client.release();
  }
});

export default router;
