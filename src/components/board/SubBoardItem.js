import React from 'react';
import { useNavigate } from 'react-router-dom';

//이전 게시물/다음 게시물 아이템
const SubBoardItem = ({ label, post }) => {
  const navigate = useNavigate();

  if (!post) return null;

  return (
    <div style={{ marginBottom: '10px' }}>
      <strong>{label}:</strong>
      <span
        onClick={() => navigate(`/board/${post.id}`)}
        style={{ marginLeft: '10px', cursor: 'pointer', textDecoration: 'underline' }}
      >
        {post.title} - {post.userId}
      </span>
    </div>
  );
};

export default SubBoardItem;