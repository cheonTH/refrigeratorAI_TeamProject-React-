import React, { useState } from 'react';
import styled from "styled-components";
import { Link, useNavigate } from "react-router-dom";
import AxiosInstance from "./AxiosInstance";
import { signInWithEmailAndPassword } from 'firebase/auth';
import { doc, getDoc, setDoc } from 'firebase/firestore';

const Container = styled.div`
    min-height: 100vh;
    display: flex;
    justify-content: center;
    align-items: center;
    background-color: #fff;
`;

const Box = styled.div`
    width: 400px;
    padding: 40px;
    background-color: white;
    display: flex;
    flex-direction: column;
    justify-content: center;
    align-items: center;
    border-radius: 8px;
    box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
`;

const Logo = styled.img`
    width: 120px;
    height: 120px;
    margin: 40px;
`;

const Input = styled.input`
    width: 100%;
    padding: 12px 14px;
    margin-bottom: 12px;
    font-size: 16px;
    border: 1px solid #ccc;
    border-radius: 6px;
    &[type="radio"] {
        width: 5%;
        margin-right: 5px;
    }
`;

const Button = styled.button`
    width: 100%;
    padding: 12px 0;
    background-color: #FF8C00;
    color: white;
    border: none;
    border-radius: 6px;
    font-size: 16px;
    cursor: pointer;
    transition: background-color 0.2s ease;
    &:hover {
        background-color: #e07b00;
    }
`;

const LinksRow = styled.div`
    display: flex;
    justify-content: center;
    align-items: center;
    width: 100%;
    margin-top: 20px;
`;

const LinkContainer = styled.div`
    display: flex;
    align-items: center;
`;

const LinkText = styled(Link)`
    color: #666;
    font-size: 14px;
    text-decoration: none;
    &:hover {
        text-decoration: underline;
    }
`;

const Divider = styled.span`
    color: #ccc;
    margin: 0 10px;
`;

const Login = ({ auth, db, handleLoginSuccess, isLoggined }) => {
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const navigate = useNavigate();

    const getAppId = () => typeof __app_id !== 'undefined' ? __app_id : 'local-dev-app-id';

    const handleLogin = async () => {
        try {
            // 1. Firebase 로그인
            const userCredential = await signInWithEmailAndPassword(auth, email, password);
            const user = userCredential.user;
            console.log("Firebase 로그인 성공:", user);

            // 2. Firebase ID 토큰 발급
            const firebaseToken = await user.getIdToken();
            console.log("Firebase ID Token:", firebaseToken);

            // 3. Spring 서버에 Firebase 토큰 전달 → JWT 발급
            const jwtRes = await AxiosInstance.post("/api/users/firebase-login", {
                firebaseToken: firebaseToken,
            });

            const jwtToken = jwtRes.data.token;
            console.log("Spring JWT 발급 성공:", jwtToken);

            // 4. JWT로 사용자 정보 요청
            const meRes = await AxiosInstance.get("/api/users/me", {
                headers: {
                    Authorization: `Bearer ${jwtToken}`,
                },
            });

            const backendUserData = meRes.data;
            console.log("백엔드 사용자 정보:", backendUserData);
            const userId = backendUserData.userId; // 👉 여기서 꺼냄

            // 5. Firestore 프로필 조회 또는 생성
            const userProfileDocRef = doc(db, `artifacts/${getAppId()}/users/${user.uid}/user_profile/data`);
            const docSnap = await getDoc(userProfileDocRef);
            let userProfileFromFirestore = null;

            if (docSnap.exists()) {
                userProfileFromFirestore = docSnap.data();
            } else {
                console.warn("Firestore에 사용자 프로필 없음. 새로 생성합니다.");
                await setDoc(userProfileDocRef, {
                    nickname: backendUserData.nickName || user.email,
                    email: user.email,
                    profileImageUrl: "https://img.freepik.com/free-vector/graident-ai-robot-vectorart_78370-4114.jpg?semt=ais_hybrid&w=740",
                    veganType: "",
                    preferredFoods: [],
                    createdAt: new Date(),
                });
                userProfileFromFirestore = (await getDoc(userProfileDocRef)).data();
            }

            // ✅ 6. localStorage에 저장
            localStorage.setItem("token", jwtToken);
            localStorage.setItem("email", user.email);
            localStorage.setItem("userId", userId);
            localStorage.setItem("nickName", userProfileFromFirestore.nickname || backendUserData.nickName);

            // 7. 로그인 후 처리
            handleLoginSuccess(user, { ...userProfileFromFirestore, token: jwtToken });

            console.log("로그인: ", isLoggined)

        } catch (err) {
            console.error("로그인 실패:", err.code || err.message, err.response?.data);
            let errorMessage = "로그인 실패: " + (err.message || err.code);
            if (err.response?.data?.message) {
                errorMessage = "로그인 실패: " + err.response.data.message;
            }
            alert(errorMessage);
        }
    };

    return (
        <Container>
            <Box>
                <Logo src="https://img.freepik.com/free-vector/graident-ai-robot-vectorart_78370-4114.jpg?semt=ais_hybrid&w=740" />
                <Input
                    placeholder="이메일"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                />
                <Input
                    placeholder="비밀번호"
                    type="password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    onKeyDown={(e) => {
                        if (e.key === 'Enter') {
                            handleLogin();
                        }
                    }}
                />
                <Button onClick={handleLogin}>로그인</Button>

                <LinksRow>
                    <LinkContainer>
                        <LinkText to="/find-id-password">비밀번호 찾기</LinkText>
                        <Divider>I</Divider>
                        <LinkText to="/signup">회원가입</LinkText>
                    </LinkContainer>
                </LinksRow>

                <Button
                    onClick={() => navigate('/')}
                    style={{ backgroundColor: "#eee", color: "#000", marginTop: "20px" }}
                >
                    메인으로 돌아가기
                </Button>
            </Box>
        </Container>
    );
};

export default Login;
