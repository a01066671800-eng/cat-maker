// town_board_ui.js — 코르크 보드 스타일 동네 소문 게시판 모달 시트 (대선(@daeseon9)님 비서 모듈 원문)
import { decorateSheet } from './sheet_kit.js';
// town_board_ui.js
// 따뜻한 동네 코르크 보드 감성의 소문 게시판 모달 시트 (좋아요 하트 인터랙션 포함)

export const DEFAULT_TOWN_POSTS = [
  {
    id: 'post_1',
    author: '생선가게 아저씨',
    title: '요즘 방파제에 은빛 고등어 떼가 몰려온다던데!',
    body: '새벽 배 들어올 때 보면 작은 삼색이 한 마리가 늘 제일 먼저 와서 구경한다니까. 영리한 녀석이야.',
    likes: 14,
  },
  {
    id: 'post_2',
    author: '한옥 찻집 주인',
    title: '처마 밑 놋쇠 풍경 소리가 유난히 맑은 날',
    body: '비 오는 오후마다 빨간 목도리를 두른 고양이가 처마 평상에 잠시 쉬어 가곤 합니다. 손님들도 다들 미소 짓네요.',
    likes: 21,
  },
  {
    id: 'post_3',
    author: '초등학생 삼총사',
    title: '학교 앞 담벼락 비밀기지 소식!!',
    body: '우리가 잃어버렸던 파란 유리구슬을 골목 고양이가 찾아줬어요! 이제 우리 대장님으로 모시기로 했음!',
    likes: 18,
  },
  {
    id: 'post_4',
    author: '편의점 야간 알바생',
    title: '새벽 2시, 온장고 앞 작은 단골손님',
    body: '폐기 나오기 10분 전만 되면 유리문 밖에서 정확히 앉아 기다리는데… 어쩜 시계보다 더 정확할까요.',
    likes: 27,
  },
];

/**
 * @param {HTMLElement} root - 모달을 마운트할 부모 요소 (기본: document.body)
 * @param {Object} options
 * @param {Array} [options.posts] - 소문 글 목록 ({ id, author, title, body, likes })
 * @param {string[]} [options.likedIds] - 이미 좋아요를 누른 글 id 목록
 * @param {Function} [options.onToggleLike] - (postId, isLiked, nextLikes) => void
 * @param {Function} [options.onClose] - 닫기 콜백
 */
export function openTownBoardSheet(root = document.body, options = {}) {
  const {
    posts = DEFAULT_TOWN_POSTS,
    likedIds = [],
    onToggleLike,
    onClose,
  } = options;

  const likedSet = new Set(likedIds);
  const localPosts = posts.map((p) => ({ ...p }));

  const overlay = document.createElement('div');
  overlay.className = 'tb-overlay';
  overlay.style.cssText =
    'position:fixed;inset:0;background:rgba(42,32,24,0.52);display:flex;align-items:center;justify-content:center;padding:16px;z-index:9999;font-family:sans-serif;';

  // 코르크 보드 프레임
  const board = document.createElement('div');
  board.className = 'tb-board';
  board.style.cssText =
    'width:100%;max-width:410px;max-height:84vh;background:#c89d6c;border:6px solid #8a5e36;border-radius:16px;box-shadow:0 14px 34px rgba(0,0,0,0.28);display:flex;flex-direction:column;overflow:hidden;';

  const header = document.createElement('div');
  header.style.cssText =
    'display:flex;align-items:center;justify-content:space-between;padding:12px 16px;background:#b58754;border-bottom:2px solid #966a3c;color:#fff8ee;';

  const titleEl = document.createElement('div');
  titleEl.className = 'tb-title';
  titleEl.textContent = '📌 동네 소문 게시판';
  titleEl.style.cssText = 'font-size:16px;font-weight:800;text-shadow:0 1px 2px rgba(0,0,0,0.2);';

  const closeBtn = document.createElement('button');
  closeBtn.type = 'button';
  closeBtn.className = 'tb-close';
  closeBtn.textContent = '✕';
  closeBtn.style.cssText =
    'border:none;background:transparent;font-size:18px;font-weight:700;color:#fff8ee;cursor:pointer;padding:2px 6px;';

  header.append(titleEl, closeBtn);

  const listWrap = document.createElement('div');
  listWrap.className = 'tb-list';
  listWrap.style.cssText =
    'padding:14px;overflow-y:auto;display:grid;gap:12px;background-image:radial-gradient(rgba(120,75,35,0.12) 1px, transparent 1px);background-size:10px 10px;';

  board.append(header, listWrap);
  overlay.appendChild(board);
  root.appendChild(overlay);
  decorateSheet({ panel: board, overlay, close });

  const noteColors = ['#fff9db', '#fff3e0', '#f1f8e9', '#fce4ec'];

  function renderPosts() {
    listWrap.innerHTML = '';
    localPosts.forEach((post, idx) => {
      const isLiked = likedSet.has(post.id);
      const note = document.createElement('article');
      note.className = 'tb-note';
      note.dataset.id = post.id;
      const bg = noteColors[idx % noteColors.length];
      note.style.cssText = `position:relative;background:${bg};padding:14px 14px 12px;border-radius:6px;box-shadow:0 4px 10px rgba(60,38,18,0.2);color:#433426;border:1px solid rgba(140,105,65,0.25);`;

      // 압정 장식
      const pin = document.createElement('div');
      pin.style.cssText =
        'position:absolute;top:8px;left:50%;transform:translateX(-50%);width:10px;height:10px;border-radius:50%;background:#d9534f;box-shadow:0 1px 3px rgba(0,0,0,0.3);';

      const authorEl = document.createElement('div');
      authorEl.className = 'tb-author';
      authorEl.textContent = `✍️ ${post.author}`;
      authorEl.style.cssText = 'font-size:11px;font-weight:700;color:#7a624b;margin-top:6px;';

      const postTitle = document.createElement('h4');
      postTitle.className = 'tb-note-title';
      postTitle.textContent = post.title;
      postTitle.style.cssText = 'margin:4px 0 6px;font-size:14px;font-weight:800;line-height:1.35;';

      const postBody = document.createElement('p');
      postBody.className = 'tb-note-body';
      postBody.textContent = post.body;
      postBody.style.cssText = 'margin:0 0 10px;font-size:13px;line-height:1.5;color:#544333;';

      const footer = document.createElement('div');
      footer.style.cssText = 'display:flex;justify-content:flex-end;';

      const likeBtn = document.createElement('button');
      likeBtn.type = 'button';
      likeBtn.className = `tb-like${isLiked ? ' is-liked' : ''}`;
      likeBtn.dataset.id = post.id;
      likeBtn.style.cssText = `display:inline-flex;align-items:center;gap:5px;padding:5px 10px;border-radius:999px;border:1px solid ${
        isLiked ? '#e06666' : '#d5c3aa'
      };background:${isLiked ? '#ffe8e8' : '#ffffff'};color:${
        isLiked ? '#c93b3b' : '#6d5a47'
      };font-size:12px;font-weight:700;cursor:pointer;transition:transform 0.1s;`;
      likeBtn.textContent = `${isLiked ? '❤️' : '🤍'} ${post.likes}`;

      likeBtn.addEventListener('click', () => {
        if (likedSet.has(post.id)) {
          likedSet.delete(post.id);
          post.likes = Math.max(0, post.likes - 1);
        } else {
          likedSet.add(post.id);
          post.likes += 1;
        }
        onToggleLike?.(post.id, likedSet.has(post.id), post.likes);
        renderPosts();
      });

      footer.appendChild(likeBtn);
      note.append(pin, authorEl, postTitle, postBody, footer);
      listWrap.appendChild(note);
    });
  }

  function close() {
    overlay.remove();
    onClose?.();
  }

  closeBtn.addEventListener('click', close);
  overlay.addEventListener('click', (e) => {
    if (e.target === overlay) close();
  });

  renderPosts();
  return { close };
}

export default { DEFAULT_TOWN_POSTS, openTownBoardSheet };
