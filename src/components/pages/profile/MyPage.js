// src/components/pages/profile/MyPage.js
import React, { useEffect, useState } from "react"; // 'react'에 따옴표 확인
import styled from "styled-components";
import { Link, useNavigate, useLocation, Outlet } from "react-router-dom"; 
import { doc, getDoc, getDocs, collection } from 'firebase/firestore'; 

const Container = styled.div`
    display: flex;
    max-width: 1200px;
    margin: 40px auto;
    padding: 20px;
    background-color: #fff;
    border-radius: 8px;
    box-shadow: 0 2px 10px rgba(0, 0, 0, 0.1);
    min-height: 70vh; 
`;

const Sidebar = styled.div`
    width: 240px;
    background-color: #FF8C00;
    padding: 40px 20px;
    display: flex;
    flex-direction: column;
    align-items: center;
    border-radius: 8px 0 0 8px;
`;

const ProfilePic = styled.img`
    width: 100px;
    height: 100px;
    border-radius: 50%;
    object-fit: cover;
    margin-bottom: 15px;
    border: 3px solid #fff;
    box-shadow: 0 0 10px rgba(0,0,0,0.2);
`;

const SidebarHeader = styled.h2`
    font-size: 24px;
    color: #333;
    margin-bottom: 30px;
    text-align: center;
    color: #fff;
`;

const SidebarNickname = styled.p`
    font-size: 1.4em;
    font-weight: bold;
    color: #fff;
    margin-bottom: 20px;
`;

const NavList = styled.ul`
    list-style: none;
    padding: 0;
    width: 100%;
`;

const NavItem = styled.li`
    margin-bottom: 15px;
    width: 100%;
`;

const NavLink = styled(Link)`
    display: block;
    padding: 12px 15px;
    background-color: #fff;
    color: #FF8C00;
    text-decoration: none;
    border-radius: 5px;
    font-weight: bold;
    transition: background-color 0.3s ease, color 0.3s ease;
    text-align: center;

    &:hover {
        background-color: #f0f0f0;
        color: #e67e00;
    }

    &.active {
        background-color: #e67e00;
        color: #fff;
    }
`;

const Content = styled.div`
    flex: 1;
    padding: 30px 40px;
    background-color: #f9f9f9;
    border-radius: 0 8px 8px 0;
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: flex-start;
`;

const ContentHeader = styled.h2`
    font-size: 28px;
    color: #333;
    margin-bottom: 30px;
    text-align: center;
    width: 100%;
`;

// 멤버십 섹션 스타일 (MyPage 홈에서만 사용)
const MembershipContainer = styled.div`
    display: flex;
    gap: 30px;
    width: 100%;
    justify-content: center;
    margin-top: 30px;
`;

const MembershipBox = styled.div`
    background-color: #fff;
    border: 1px solid #eee;
    border-radius: 10px;
    padding: 25px;
    flex: 1;
    display: flex;
    flex-direction: column;
    align-items: center;
    box-shadow: 0 2px 8px rgba(0, 0, 0, 0.05);
`;

const BoxTitle = styled.h3`
    font-size: 1.5em;
    color: #555;
    margin-bottom: 15px;
`;

const BoxImage = styled.img`
    width: 100px;
    height: 100px;
    object-fit: cover;
    border-radius: 50%;
    margin-bottom: 15px;
    border: 3px solid #FF8C00;
`;

const GradeText = styled.p`
    font-size: 1.3em;
    font-weight: bold;
    color: #FF8C00;
    margin-bottom: 5px;
`;

const ScoreText = styled.p`
    font-size: 1em;
    color: #777;
`;

const MyPage = ({ db, auth, userId, userProfile, children }) => {
    const navigate = useNavigate();
    const location = useLocation();
    const [currentRank, setCurrentRank] = useState('브론즈'); 
    const [currentScore, setCurrentScore] = useState(0); 

    const getAppId = () => typeof __app_id !== 'undefined' ? __app_id : 'local-dev-app-id';

    const isNavLinkActive = (path) => location.pathname.startsWith(path);

    useEffect(() => {
        const fetchUserData = async () => {
            if (db && userId) {
            }
        };

        if (userId && db) {
            fetchUserData();
        }
    }, [userId, db]); 

    const isMyPageHome = location.pathname === '/my-page' || location.pathname === '/my-page/';

    return (
        <Container>
            <Sidebar>
                <ProfilePic 
                    src={userProfile?.profileImageUrl || "https://img.freepik.com/free-vector/graident-ai-robot-vectorart_78370-4114.jpg?semt=ais_hybrid&w=740"} 
                    alt="프로필 이미지" 
                />
                <SidebarNickname>{userProfile?.nickname || "사용자"}</SidebarNickname>
                <NavList>
                    <NavItem>
                        <NavLink to="/my-page" className={isNavLinkActive("/my-page") && isMyPageHome ? "active" : ""}>
                            마이페이지 홈
                        </NavLink>
                    </NavItem>
                    <NavItem>
                        <NavLink to="/my-page/info-edit" className={isNavLinkActive("/my-page/info-edit") ? "active" : ""}>
                            개인 정보 수정
                        </NavLink>
                    </NavItem>
                    <NavItem>
                        <NavLink to="/my-page/membership" className={isNavLinkActive("/my-page/membership") ? "active" : ""}>
                            멤버쉽 설명
                        </NavLink>
                    </NavItem>
                    <NavItem>
                        <NavLink to="/my-page/delete-account" className={isNavLinkActive("/my-page/delete-account") ? "active" : ""}>
                            회원 탈퇴
                        </NavLink>
                    </NavItem>
                </NavList>
            </Sidebar>

            <Content>
                {isMyPageHome ? (
                    <>
                        <ContentHeader>마이페이지 홈</ContentHeader>
                        <MembershipContainer>
                            <MembershipBox>
                                <BoxTitle>나의 멤버십 등급</BoxTitle>
                                <BoxImage src="https://img.freepik.com/free-vector/graident-ai-robot-vectorart_78370-4114.jpg?semt=ais_hybrid&w=740" alt="현재 등급 이미지" />
                                <GradeText>{currentRank}</GradeText>
                                <ScoreText>현재 점수: {currentScore}</ScoreText>
                            </MembershipBox>

                            <MembershipBox>
                                <BoxTitle>다음 등급</BoxTitle>
                                <BoxImage src="https://img.freepik.com/free-vector/graident-ai-robot-vectorart_78370-4114.jpg?semt=ais_hybrid&w=740" alt="다음 등급 이미지" />
                                <GradeText>실버</GradeText>
                                <ScoreText>다음 등급까지 필요한 점수: 100</ScoreText>
                            </MembershipBox>
                        </MembershipContainer>
                    </>
                ) : (
                    <Outlet /> 
                )}
            </Content>
        </Container>
    );
};

export default MyPage;