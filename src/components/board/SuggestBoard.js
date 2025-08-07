import React, { useContext, useEffect, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import "./Board.css";
import BoardItem from "./BoardItem";
import { BoardContext } from "./context/BoardContext";
import BoardCardItem from "./BoardCardItem";

const SuggestBoard = () => {
    const { boardList } = useContext(BoardContext)
    const [randomPosts, setRandomPosts] = useState([])

    const location = useLocation();

    const navigate = useNavigate();

    //추천 게시물 랜덤으로 불러오기
    useEffect(() => {
        if (boardList.length > 0) {
            const shuffled = [...boardList].sort(() => 0.5 - Math.random())
            const selected = shuffled.slice(0, 5)
            setRandomPosts(selected)
        }
    }, [])

    return (
        <div>
            <h1 className='board-titles'>추천 게시글</h1>
            <div className="board-container">

                <div className='board-category-buttons'>
                    <Link to="/community" className={`non-active-button ${location.pathname === '/community' && !location.pathname.includes('/community/pop') && !location.pathname.includes('/community/suggest') && !location.pathname.includes('/community/save') ? 'active-button' : ''}`}>전체</Link>
                    <Link to="/community/pop" className={`non-active-button ${location.pathname === '/community/pop' ? 'active-button' : ''}`}>인기</Link>
                    <Link to="/community/suggest" className={`non-active-button ${location.pathname === '/community/suggest' ? 'active-button' : ''}`}>추천</Link>
                    <Link to="/community/save" className={`non-active-button ${location.pathname === '/community/save' ? 'active-button' : ''}`}>저장</Link>
                </div>
                <div className="board-items card-view">
                    {randomPosts.length > 0 ? (
                        randomPosts.map(post => (
                            <Link className="board-item-link" to={`/board/${post.id}`} key={post.id}>
                                <BoardCardItem
                                    id={post.id}
                                    title={post.title}
                                    author={post.userId}
                                    writeTime={post.writingTime}
                                    imageUrl={post.imageUrls?.[0] || ""}
                                    likeCount={post.likeCount}
                                    cookingTime={post.cookingTime}
                                    difficulty={post.difficulty}
                                    category={post.category}
                                    isSaved={post.isSaved}
                                />
                            </Link>
                        ))) :(
                            <p className="no-result">추천 게시글이 없습니다.</p>
                        )}
                </div>
            </div>
        </div>
        
    )
}

export default SuggestBoard