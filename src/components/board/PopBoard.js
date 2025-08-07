// src/components/board/PopBoard.js
import React, { useContext, useState } from 'react';
import './Board.css';
import { Link, useNavigate, useLocation } from 'react-router-dom'; // useLocation 임포트 추가
import BoardItem from './BoardItem'; // BoardItem 임포트 유지 (사용은 안 하지만)
import { BoardContext } from './context/BoardContext';
import BoardCardItem from './BoardCardItem';

const PopBoard = () => {
  const { boardList } = useContext(BoardContext)
  
    const navigate = useNavigate();
    const location = useLocation(); // 현재 경로 확인용

  //인기 게시물 불러오기
  const topFive = [...boardList]
    .filter(post => post.likeCount > 0)
    .sort((a, b) => b.likeCount - a.likeCount)
    .slice(0, 5)

  return (
    <div>
      <h1 className='board-titles'>인기 게시글 TOP5</h1>
      <div className="board-container">

        <div className='board-category-buttons'>
            <Link to="/community" className={`non-active-button ${location.pathname === '/community' && !location.pathname.includes('/community/pop') && !location.pathname.includes('/community/suggest') && !location.pathname.includes('/community/save') ? 'active-button' : ''}`}>전체</Link>
            <Link to="/community/pop" className={`non-active-button ${location.pathname === '/community/pop' ? 'active-button' : ''}`}>인기</Link>
            <Link to="/community/suggest" className={`non-active-button ${location.pathname === '/community/suggest' ? 'active-button' : ''}`}>추천</Link>
            <Link to="/community/save" className={`non-active-button ${location.pathname === '/community/save' ? 'active-button' : ''}`}>저장</Link>
        </div>
        <div className="board-items card-view">
          {topFive.length > 0 ? (
            topFive.map(post => (
              <Link className="board-item-link" to={`/community/${post.id}`} key={post.id}> {/* 경로 변경 */}
                  <BoardCardItem
                      key={post.id}
                      id={post.id}
                      title={post.title}
                      author={post.author}
                      writeTime={post.writingTime}
                      imageUrl={post.imageUrls?.[0] || ""}
                      likeCount={post.likeCount}
                      cookingTime={post.cookingTime}
                      difficulty={post.difficulty}
                      category={post.category}
                      isSaved={post.isSaved}
                  />
              </Link>
            ))) : (
                  <p className="no-result">인기 게시글이 없습니다.</p>
            )}
        </div>
      </div>
    </div>
    
  );
};

export default PopBoard;
