import express from 'express'
import pool from '../config/database.js'
import { requireAdmin } from "../middleware/authMiddleware.js";
const router = express.Router()
const allowedDifficulties = new Set(['easy', 'medium', 'hard']);

const normalizeDifficulty = (value) => {
  if (typeof value !== 'string') {
    return null;
  }
  const normalized = value.trim().toLowerCase();
  return allowedDifficulties.has(normalized) ? normalized : null;
};

// get으로 조회
router.get('/',async(req,res)=>{
  const difficulty = normalizeDifficulty(req.query?.difficulty);
  const hasDifficultyQuery = typeof req.query?.difficulty !== 'undefined';

  if (hasDifficultyQuery && !difficulty) {
    return res.status(400).json({error:'difficulty는 easy, medium, hard 중 하나여야 합니다.'})
  }

  try{
    const result = difficulty
      ? await pool.query("SELECT * FROM common_sense WHERE difficulty = $1 ORDER BY id", [difficulty])
      : await pool.query("SELECT * FROM common_sense ORDER BY id")
    res.json(result.rows)
  }
  catch(err){
    console.error(err)
    res.status(500).json({error:'데이터 조회 실패'})
  }
})

//post로 데이터 추가
router.post('/', requireAdmin, async(req,res)=>{
  const {question, answer, difficulty: rawDifficulty} = req.body
  const difficulty = typeof rawDifficulty === 'undefined' ? 'easy' : normalizeDifficulty(rawDifficulty);

  //값이 없을 때
  if(!question || !answer){
    return res.status(400).json({error:'값이 없음'})
  }
  if (!difficulty) {
    return res.status(400).json({error:'difficulty는 easy, medium, hard 중 하나여야 합니다.'})
  }

  try{
    await pool.query(
      'INSERT INTO common_sense (question, answer, difficulty) VALUES ($1,$2,$3)',
      [question,answer,difficulty]
    )
    // 성공시 응답
    res.status(201).json({message:'데이터 추가 완료'})
  }
  catch(err){
    console.error(err)
    res.status(500).json({error:'데이터 추가 실패'})
  }
})

router.put('/:id', requireAdmin, async (req, res) => {
  const { id } = req.params;
  const { question, answer, difficulty: rawDifficulty } = req.body;
  const hasDifficulty = typeof rawDifficulty !== 'undefined';
  const difficulty = hasDifficulty ? normalizeDifficulty(rawDifficulty) : null;

  if (!question || !answer) {
    return res.status(400).json({ error: '값이 없음' })
  }
  if (hasDifficulty && !difficulty) {
    return res.status(400).json({error:'difficulty는 easy, medium, hard 중 하나여야 합니다.'})
  }

  try {
    const result = await pool.query(
      'UPDATE common_sense SET question = $1, answer = $2, difficulty = COALESCE($3, difficulty) WHERE id = $4',
      [question, answer, difficulty, id]
    )

    if (result.rowCount === 0) {
      return res.status(404).json({ error: '데이터를 찾을 수 없습니다.' })
    }

    return res.status(200).json({ message: '데이터 수정 완료' })
  } catch (err) {
    console.error(err)
    return res.status(500).json({ error: '데이터 수정 실패' })
  }
})

router.delete('/:id', requireAdmin, async (req, res) => {
  const { id } = req.params;

  try {
    const result = await pool.query('DELETE FROM common_sense WHERE id = $1', [id])

    if (result.rowCount === 0) {
      return res.status(404).json({ error: '데이터를 찾을 수 없습니다.' })
    }

    return res.status(200).json({ message: '데이터 삭제 완료' })
  } catch (err) {
    console.error(err)
    return res.status(500).json({ error: '데이터 삭제 실패' })
  }
})

export default router
