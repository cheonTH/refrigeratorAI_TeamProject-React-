// src/components/board/SaveBoard.js
import React, { useContext, useEffect, useState } from 'react';
import './Board.css';
import { Link, useNavigate, useLocation } from 'react-router-dom'; // useLocation 임포트 추가
import { BoardContext } from './context/BoardContext';
import BoardCardItem from './BoardCardItem';

const SaveBoard = () => {
    const [value, setValue] = useState('');
    const [search, setSearch] = useState('');
    const [searchResult, setSearchResult] = useState(false);

    const [currentPage, setCurrentPage] = useState(1);
    const [postsPerPage, setPostsPerPage] = useState(9);
    const [totalPages, setTotalPages] = useState(1);

    const { boardList } = useContext(BoardContext);
    const navigate = useNavigate();
    const location = useLocation(); // 현재 경로 확인용

    // 저장된 글만 필터링
    const savePost = boardList.filter(post => post.isSaved === true); // isSaved 필터링

    // 검색까지 반영된 저장 글
    const filteredSavePosts = savePost.filter(post =>
        post.title.toLowerCase().includes(search.toLowerCase())
    );

    // 현재 페이지 게시글
    const indexOfLastPost = currentPage * postsPerPage;
    const indexOfFirstPost = indexOfLastPost - postsPerPage;
    const currentPosts = filteredSavePosts.slice(indexOfFirstPost, indexOfLastPost);

    // 페이지 수 계산
    useEffect(() => {
        const total = Math.ceil(filteredSavePosts.length / postsPerPage);
        setTotalPages(total);
    }, [filteredSavePosts, postsPerPage]);

    // 검색 실행
    const handleSearch = () => {
        if (value.trim() !== '') {
            setSearch(value);
            setCurrentPage(1);
            setSearchResult(true);
        } else {
            // alert('검색할 내용을 입력해주세요'); // TODO: 커스텀 모달로 변경
            console.log('검색할 내용을 입력해주세요');
        }
    };

    const paginate = (pageNumber) => setCurrentPage(pageNumber);

    return (
        <div>
            <h1 className='board-titles'>저장된 게시글</h1>
            <div className="board-container">
                <div className='board-category-buttons'>
                    <Link to="/community" className={`non-active-button ${location.pathname === '/community' && !location.pathname.includes('/community/pop') && !location.pathname.includes('/community/suggest') && !location.pathname.includes('/community/save') ? 'active-button' : ''}`}>전체</Link>
                    <Link to="/community/pop" className={`non-active-button ${location.pathname === '/community/pop' ? 'active-button' : ''}`}>인기</Link>
                    <Link to="/community/suggest" className={`non-active-button ${location.pathname === '/community/suggest' ? 'active-button' : ''}`}>추천</Link>
                    <Link to="/community/save" className={`non-active-button ${location.pathname === '/community/save' ? 'active-button' : ''}`}>저장</Link>
                </div>

                <div className="board-items card-view">
                    {currentPosts.length > 0 ? (
                        currentPosts.map(post => (
                            <Link className="board-item-link" to={`/community/${post.id}`} key={post.id}> {/* 경로 변경 */}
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
                                    commentCount={post.commentCount}
                                    isSaved={post.isSaved}
                                />
                            </Link>
                        ))
                    ) : searchResult ? (
                        <p className="no-result">‘{search}’에 대한 검색 결과가 없습니다.</p>
                    ) : (
                        <p className="no-result">저장된 게시글이 없습니다.</p>
                    )}
                </div>

                <div className='board-search-container'>
                    <input
                        className='board-input'
                        type='text'
                        placeholder='검색'
                        value={value}
                        onChange={(e) => setValue(e.target.value)}
                        onKeyDown={(e) => {
                            if (e.key === 'Enter') {
                                e.preventDefault();
                                handleSearch();
                            }
                        }}
                    />
                    <button onClick={handleSearch}>검색</button>
                </div>

                <div className='board-pagination'>
                    {[...Array(totalPages).keys()].map((number) => (
                        <button
                            key={number + 1}
                            className={currentPage === number + 1 ? "selected" : ""}
                            onClick={() => paginate(number + 1)}
                        >
                            {number + 1}
                        </button>
                    ))}
                </div>
            </div>
        </div>
    );
};

export default SaveBoard;
