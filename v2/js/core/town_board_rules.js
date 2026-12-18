// 동네 소문 게시판 20종 — town_board_data.js 의 triggerCondition 을 v2 상태(7개 지역 visitedLocations 등)에 맞춰 판정한다.
import { TOWN_BOARD_POSTS, getAvailableBoardPosts } from '../data/town_board_data.js';

export { TOWN_BOARD_POSTS, getAvailableBoardPosts };

/**
 * v2 엔진/세이브 상태 → town_board_data.js 의 getAvailableBoardPosts 가 기대하는 gameState.
 *  - visitedNodes  : v2 의 visitedLocations (7개 지역 노드 id: alley, convenience, vacant_lot, tiled_roof,
 *                    mountain_pavilion, teahouse, seaside — 모듈의 지역 키와 그대로 일치)
 *  - season        : v2 계절 id(spring/summer/autumn/winter — 모듈의 season 키와 일치)
 *  - stats         : v2 5스탯(0~100, 모듈 조건의 bond/wild/curiosity/obedience 수치와 같은 눈금)
 *  - equippedAccessories : 착용 중 액세서리 id 배열
 */
export function boardContext(state = {}, season = 'spring') {
  const st = state || {};
  const equipped = Array.isArray(st.equippedAccessories)
    ? st.equippedAccessories
    : Object.values(st.equippedAccessories || {}).filter(Boolean);
  return {
    week: st.week || 1,
    season,
    stats: st.stats || {},
    visitedNodes: Array.isArray(st.visitedLocations) ? st.visitedLocations : [],
    storyFlags: st.storyFlags || {},
    equippedAccessories: equipped,
  };
}

/** 지금 상태에서 해금(노출)된 동네 소문 게시글 목록 */
export function availableBoardPosts(state = {}, season = 'spring') {
  return getAvailableBoardPosts(boardContext(state, season));
}

/** 좋아요(로컬 저장 state.boardLikes)를 반영한 게시글 목록 — liked=true 면 +1된 좋아요 수로 보여 준다 */
export function boardPostsWithLikes(state = {}, season = 'spring') {
  const likes = state && state.boardLikes && typeof state.boardLikes === 'object' ? state.boardLikes : {};
  return availableBoardPosts(state, season).map((post) => ({
    ...post,
    liked: !!likes[post.id],
    likes: (post.likes || 0) + (likes[post.id] ? 1 : 0),
  }));
}

/** 좋아요를 누른 게시글 id 목록 */
export function likedBoardIds(state = {}) {
  const likes = (state && state.boardLikes) || {};
  return Object.keys(likes).filter((id) => likes[id]);
}

export default { TOWN_BOARD_POSTS, getAvailableBoardPosts, boardContext, availableBoardPosts, boardPostsWithLikes, likedBoardIds };
