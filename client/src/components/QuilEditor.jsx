import ReactQuill from 'react-quill';
import 'react-quill/dist/quill.snow.css';

// Quill 툴바 구성
const modules = {
    toolbar: [
        [{ header: [1, 2, 3, false] }],
        ['bold', 'italic', 'underline', 'strike'],
        [{ list: 'ordered' }, { list: 'bullet' }],
        ['link', 'image'],
        ['clean'],
    ],
};

// 글꼴
const formats = [
    'header',
    'bold', 'italic', 'underline', 'strike',
    'list', 'bullet',
    'link', 'image',
];

const QuillEditor = ({ value, onChange }) => {
    return (
        <div className="community-editor h-[46vh] max-h-120 min-h-72 overflow-hidden rounded-2xl border border-stone-200 bg-stone-50 transition focus-within:border-(--brand-300) focus-within:bg-white focus-within:ring-4 focus-within:ring-(--brand-50)">
            <ReactQuill
                theme="snow"
                value={value}
                onChange={onChange}
                modules={modules}
                formats={formats}
                className="h-full border-0"
                placeholder="내용을 입력하세요..."
            />
        </div>
    );
};




export default QuillEditor;
