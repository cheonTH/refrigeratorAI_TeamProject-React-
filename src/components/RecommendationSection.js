// src/components/RecommendationSection.js
import React, { useState, useEffect, useRef } from 'react'; // useRef 추가
import { collection, query, orderBy, limit, getDocs } from 'firebase/firestore';

const RecommendationSection = ({ userId, db, onSelectRecommendedRecipe }) => {
    const [recommendations, setRecommendations] = useState([]);
    const [recommending, setRecommending] = useState(false);
    const [fetchError, setFetchError] = useState(null);

    const appId = typeof __app_id !== 'undefined' ? __app_id : 'local-dev-app-id';
    const backendUrl = process.env.REACT_APP_BACKEND_URL || 'http://localhost:10000';

    // 이미지 URL 캐시를 위한 useRef (컴포넌트 리렌더링 시에도 값 유지)
    const imageUrlCache = useRef({});

    // 이미지 가져오는 함수
    const fetchRecipeImage = async (recipeTitle) => {
        const safeTitle = (recipeTitle && typeof recipeTitle === 'string' && recipeTitle.trim() !== '') ? recipeTitle.trim() : '추천 레시피';
        const displayTitleForPlaceholder = safeTitle.substring(0, Math.min(safeTitle.length, 15));
        const encodedDisplayTitle = encodeURIComponent(displayTitleForPlaceholder);
        const defaultPlaceholderUrl = `https://placehold.co/300x200/E0E0E0/333333?text=${encodedDisplayTitle}`;

        // 캐시에 이미 있는 경우 캐시된 URL 반환
        if (imageUrlCache.current[safeTitle]) {
            return imageUrlCache.current[safeTitle];
        }

        try {
            const response = await fetch(`${backendUrl}/get-recipe-image`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ recipeTitle: safeTitle })
            });
            const data = await response.json();
            
            if (response.ok && data.imageUrl) {
                // 유효한 URL인지 간단히 검사
                if (data.imageUrl.startsWith('http://') || data.imageUrl.startsWith('https://')) {
                    imageUrlCache.current[safeTitle] = data.imageUrl; // 캐시에 저장
                    return data.imageUrl;
                } else {
                    console.warn(`백엔드에서 유효하지 않은 이미지 URL 반환: ${data.imageUrl}. 플레이스홀더 사용.`);
                    imageUrlCache.current[safeTitle] = defaultPlaceholderUrl; // 캐시에 저장
                    return defaultPlaceholderUrl;
                }
            } else {
                console.warn(`백엔드에서 이미지 URL을 찾을 수 없거나 응답 오류: ${safeTitle}. 플레이스홀더 사용.`);
                return defaultPlaceholderUrl;
            }
        } catch (error) {
            console.error(`이미지 가져오기 실패 for ${safeTitle}:`, error);
            imageUrlCache.current[safeTitle] = defaultPlaceholderUrl; // 캐시에 저장
            return defaultPlaceholderUrl;
        }
    };

    // 백엔드에서 개인화된 레시피 추천을 가져오는 함수
    const fetchPersonalizedRecommendations = async () => {
        if (!userId || !db) {
            setFetchError("사용자 정보가 없어 개인 맞춤 추천을 불러올 수 없습니다.");
            return;
        }

        setRecommending(true);
        setFetchError(null);
        setRecommendations([]);

        try {
            const userActivityRef = collection(db, `artifacts/${appId}/users/${userId}/user_activity_logs`);
            const q = query(userActivityRef, orderBy("timestamp", "desc"), limit(50));
            const querySnapshot = await getDocs(q);
            
            let preferredRecipesSet = new Set();
            let favoriteRecipesSet = new Set();

            querySnapshot.forEach(doc => {
                const data = doc.data();
                const recipeTitle = data.recipeTitle;
                const actionType = data.actionType;

                if (recipeTitle && typeof recipeTitle === 'string' && recipeTitle.trim() !== '') {
                    if (actionType === 'view') {
                        preferredRecipesSet.add(recipeTitle);
                    } else if (actionType === 'favorite') {
                        preferredRecipesSet.add(recipeTitle);
                        favoriteRecipesSet.add(recipeTitle);
                    }
                }
            });

            const preferredRecipesList = Array.from(preferredRecipesSet);
            const favoriteRecipesList = Array.from(favoriteRecipesSet);

            const response = await fetch(`${backendUrl}/recommend-personalized-recipes`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    userId: userId,
                    preferredIngredients: preferredRecipesList,
                    favoriteRecipesSummary: favoriteRecipesList
                })
            });

            const data = await response.json();

            if (response.ok) {
                const recommendedNames = data.recommendations || [];
                
                const recipesWithImages = await Promise.all(
                    recommendedNames.map(async (name) => {
                        if (name && typeof name === 'string' && name.trim() !== '') {
                            const imageUrl = await fetchRecipeImage(name);
                            return { name, imageUrl };
                        }
                        return null;
                    })
                );
                setRecommendations(recipesWithImages.filter(item => item !== null));
            } else {
                setFetchError(data.error || '개인 맞춤 추천을 가져오는 데 실패했습니다.');
                setRecommendations([]);
            }
        } catch (err) {
            console.error("개인 맞춤 추천 API 호출 실패:", err);
            setFetchError("개인 맞춤 추천을 불러오는 데 네트워크 오류가 발생했습니다.");
        } finally {
            setRecommending(false);
        }
    };

    useEffect(() => {
        if (userId && db) {
            fetchPersonalizedRecommendations();
        }
    }, [userId, db]);

    if (recommending) {
        return <p className="loading-message">개인 맞춤 레시피를 추천 중...</p>;
    }

    if (fetchError) {
        return <p className="error-message">{fetchError}</p>;
    }

    if (recommendations.length === 0) {
        return <p className="no-recipes-message">추천 레시피가 아직 없습니다. 활동을 기록해주세요!</p>;
    }

    return (
        <div className="recommended-recipes-box">
            <h4 className="recommended-recipes-headline">✨ 당신을 위한 맞춤 레시피 ✨</h4>
            <div className="recipe-cards-grid">
                {recommendations.map((recipe, idx) => (
                    recipe && recipe.name && (
                        <div 
                            className="recipe-card clickable"
                            key={idx} 
                            onClick={() => onSelectRecommendedRecipe(recipe.name)}
                        >
                            <img 
                                src={recipe.imageUrl || `https://placehold.co/300x200/E0E0E0/333333?text=URL+없음`} // imageUrl이 없으면 이 대체 URL 사용
                                alt={recipe.name} 
                                className="card-image"
                                onError={(e) => {
                                    e.target.onerror = null; // 무한 루프 방지
                                    console.warn(`이미지 로드 실패 (프론트엔드 onError): ${recipe.name}. URL: ${e.target.src}`);
                                    e.target.src = `https://placehold.co/300x200/E0E0E0/333333?text=로딩+실패`; // 최종 대체 이미지
                                }}
                            />
                            <div className="card-content">
                                <h3>{recipe.name}</h3>
                                <p>AI가 당신의 취향을 분석하여 추천했습니다.</p>
                                <div className="card-meta">
                                    <span>AI 추천</span>
                                </div>
                            </div>
                        </div>
                    )
                ))}
            </div>
        </div>
    );
};

export default RecommendationSection;
