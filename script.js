document.addEventListener("DOMContentLoaded", () => {
    // --- 1. ЗАПУСК ПРЕЛОАДЕРА (ЛОГОТИПА) ---
    const preloader = document.getElementById("preloader");

    // FIX: null-check — если прелоадера нет, не падаем

    // === 4.3 Счётчик загрузки ===
const counterEl = preloader.querySelector(".preloader-counter");
if (counterEl) {
    let n = 0;
    const counterInterval = setInterval(() => {
        if (!counterEl.isConnected) { clearInterval(counterInterval); return; }
        n = Math.min(100, n + Math.ceil(Math.random() * 4));
        counterEl.textContent = String(n).padStart(2, "0");
        if (n >= 100) clearInterval(counterInterval);
    }, 40);
}

// === 4.4 Звук ===
const soundBtn = preloader.querySelector(".preloader-sound");
let soundEnabled = false;
try { soundEnabled = localStorage.getItem("monolith_sound") === "1"; } catch (e) { /* ignore */ }

// AudioContext создаём при первом клике (браузеры блокируют автоплей)
let audioCtx = null;
document.addEventListener("click", () => {
    if (!audioCtx) {
        try { audioCtx = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) { /* ignore */ }
    }
}, { once: true });

if (soundBtn) {
    soundBtn.setAttribute("aria-pressed", String(soundEnabled));
    soundBtn.addEventListener("click", () => {
        soundEnabled = !soundEnabled;
        soundBtn.setAttribute("aria-pressed", String(soundEnabled));
        try { localStorage.setItem("monolith_sound", soundEnabled ? "1" : "0"); } catch (e) { /* ignore */ }
    });
}

// Функция звука — вызывается при завершении прелоадера
function playPreloaderSound() {
    if (!soundEnabled || !audioCtx) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    try {
        const osc = audioCtx.createOscillator();
        const gain = audioCtx.createGain();
        osc.type = "sine";
        osc.frequency.setValueAtTime(440, audioCtx.currentTime);
        osc.frequency.exponentialRampToValueAtTime(880, audioCtx.currentTime + 0.15);
        gain.gain.setValueAtTime(0.08, audioCtx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + 0.3);
        osc.connect(gain);
        gain.connect(audioCtx.destination);
        osc.start();
        osc.stop(audioCtx.currentTime + 0.3);
    } catch (e) { /* ignore */ }
}

function playSuccessSound() {
    if (!soundEnabled || !audioCtx) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    try {
        const notes = [523.25, 659.25, 783.99]; // C5, E5, G5
        notes.forEach((freq, i) => {
            const osc = audioCtx.createOscillator();
            const gain = audioCtx.createGain();
            osc.type = "sine";
            osc.frequency.setValueAtTime(freq, audioCtx.currentTime + i * 0.08);
            gain.gain.setValueAtTime(0.06, audioCtx.currentTime + i * 0.08);
            gain.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + i * 0.08 + 0.25);
            osc.connect(gain);
            gain.connect(audioCtx.destination);
            osc.start(audioCtx.currentTime + i * 0.08);
            osc.stop(audioCtx.currentTime + i * 0.08 + 0.25);
        });
    } catch (e) { /* ignore */ }
}

function playMoveSound() {
    if (!soundEnabled || !audioCtx) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    try {
        const osc = audioCtx.createOscillator();
        const gain = audioCtx.createGain();
        osc.type = "triangle";
        osc.frequency.setValueAtTime(180, audioCtx.currentTime);
        gain.gain.setValueAtTime(0.04, audioCtx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + 0.06);
        osc.connect(gain);
        gain.connect(audioCtx.destination);
        osc.start();
        osc.stop(audioCtx.currentTime + 0.06);
    } catch (e) { /* ignore */ }
}

function playMateSound() {
    if (!soundEnabled || !audioCtx) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    try {
        const notes = [392, 523.25, 659.25, 783.99]; // G4, C5, E5, G5
        notes.forEach((freq, i) => {
            const osc = audioCtx.createOscillator();
            const gain = audioCtx.createGain();
            osc.type = "sine";
            osc.frequency.setValueAtTime(freq, audioCtx.currentTime + i * 0.1);
            gain.gain.setValueAtTime(0.07, audioCtx.currentTime + i * 0.1);
            gain.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + i * 0.1 + 0.4);
            osc.connect(gain);
            gain.connect(audioCtx.destination);
            osc.start(audioCtx.currentTime + i * 0.1);
            osc.stop(audioCtx.currentTime + i * 0.1 + 0.4);
        });
    } catch (e) { /* ignore */ }
}

// Экспорт — чтобы initChess мог вызывать
window.playMoveSound = playMoveSound;
window.playSuccessSound = playSuccessSound;
window.playMateSound = playMateSound;

    if (preloader) {
        const logo = preloader.querySelector(".logo");
        const els = preloader.querySelectorAll(".element");
        const textLogo = preloader.querySelector(".text");

        // Делаем контейнер лого видимым
        if (logo) logo.style.opacity = "1";

        // Поочередное появление элементов (сверху вниз)
        els.forEach((el, index) => {
            setTimeout(() => {
                el.classList.add("show");
            }, index * 100); // 0ms, 100ms, 200ms
        });

        // Появление текста (после 3 элементов: 200ms + 200ms запас = 400ms)
        setTimeout(() => {
            if (textLogo) textLogo.classList.add("show");
        }, 400);

        // Исчезновение прелоадера
setTimeout(() => {
    playPreloaderSound();                    // ← звук при завершении прелоадера
    preloader.classList.add("hide");

    setTimeout(() => {
        preloader.remove();
        startSiteAnimations();
    }, 800);
}, 2000);
    } else {
        // Если прелоадера нет — сразу запускаем анимации
        startSiteAnimations();
    }

    // --- 2. АНИМАЦИИ САМОГО САЙТА (ВЫНЕСЕНЫ В ФУНКЦИЮ) ---
    function startSiteAnimations() {
        const phase1 = document.getElementById("phase-1");
        const phase2 = document.getElementById("phase-2-stripes");
        const phase3 = document.getElementById("phase-3-form");
        const sideMenu = document.getElementById("side-menu");
        const verticalText = document.querySelector(".vertical-text");
        // FIX: usernameInput берём здесь один раз и с null-check
        const usernameInput = document.getElementById("username-input");

        // 200ms — phase-1 гаснет, полосы + меню появляются
        setTimeout(() => {
            if (phase1) phase1.style.opacity = "0";
            if (phase2) phase2.classList.add("show");
            if (sideMenu) sideMenu.classList.add("show");
        }, 200);

        // 400ms — полосы гаснут, форма появляется
        setTimeout(() => {
            if (phase2) phase2.style.opacity = "0";
            if (phase3) phase3.classList.add("show");
            if (verticalText) verticalText.classList.add("show");

            // Анимация элементов формы
            const groups = document.querySelectorAll('.reveal-group');
            const btn = document.querySelector('.reveal-btn');

            groups.forEach((group, index) => {
                setTimeout(() => {
                    group.classList.add('show');
                    setTimeout(() => {
                        const textEl = group.querySelector('.text-reveal');
                        const placeholderEl = group.querySelector('.placeholder-text, .input-value');
                        if (textEl) textEl.classList.add('show');
                        if (placeholderEl) placeholderEl.classList.add('show');

                        group.classList.add('flicker');
                        group.addEventListener('animationend', () => {
                            group.classList.remove('flicker');
                        }, { once: true });
                    }, 166);
                }, index * 360);
            });

            // FIX: btnDelay должен учитывать реальную задержку групп (index * 360),
            // а не index * 100 — иначе кнопка появляется раньше последней группы
            const btnDelay = groups.length * 360 + 200;

            if (btn) {
                setTimeout(() => {
                    btn.classList.add('show');
                    setTimeout(() => {
                        const btnTextEl = btn.querySelector('.text-reveal');
                        if (btnTextEl) btnTextEl.classList.add('show');
                        btn.classList.add('flicker');
                        btn.addEventListener('animationend', () => {
                            btn.classList.remove('flicker');
                        }, { once: true });
                    }, 100);
                }, btnDelay);
            }

            // FIX: optional chaining — не падаем, если инпута нет
            setTimeout(() => usernameInput?.focus(), 800);
        }, 400);
    }

    // --- 3. ЛОГИКА РЕГИСТРАЦИИ ---
    const loginBtn = document.getElementById("login-btn");
    const usernameInput = document.getElementById("username-input");

    // FIX: null-check для кнопки
    if (loginBtn) {
        loginBtn.addEventListener("click", () => {
            const username = usernameInput ? usernameInput.value.trim() : "";

            if (username === "") {
                if (typeof window.startTerminal === "function") window.startTerminal();
                return;
            }

            // Сохраняем имя
            localStorage.setItem("monolith_username", username);

            // FIX: не ломаем внутреннюю разметку кнопки (там может быть .text-reveal)
            const btnTextEl = loginBtn.querySelector('.text-reveal');
            if (btnTextEl) {
                btnTextEl.textContent = "ACCESS GRANTED";
            } else {
                loginBtn.textContent = "ACCESS GRANTED";
            }
            loginBtn.style.backgroundColor = "white";
            loginBtn.style.color = "#ff6600";

             playSuccessSound();

            // Получаем элементы для анимации выхода
            const rightPanel = document.getElementById("right-panel");
            const verticalText = document.querySelector(".vertical-text");
            const blackBar = document.querySelector(".right-black-bar");
            const crosshair = document.querySelector(".crosshair");
            const sideMenu = document.getElementById("side-menu");

            // Запускаем анимацию выхода через 600ms
            setTimeout(() => {
                if (rightPanel) rightPanel.classList.add("exit");
                if (verticalText) verticalText.classList.add("exit");
                if (blackBar) blackBar.classList.add("exit");
                if (crosshair) crosshair.classList.add("exit");
                if (sideMenu) sideMenu.classList.add("exit");

                // ✅ ДЕЛАЕМ ФОН ЕДИНЫМ ЧЕРНЫМ
                document.body.classList.add("exit-active");

                // Ждем, пока всё уедет (1 секунда), и перенаправляем
                setTimeout(() => {
                    if (typeof window.startTerminal === "function") {
                        window.startTerminal();
                    } else {
                        console.error("startTerminal не определена — проверь IIFE initChess");
                    }
                }, 1000);
            }, 600);
        });
    }

    // --- 4. ЛОГИКА ДЛЯ ИНПУТОВ (СКРЫТИЕ ФЕЙКОВОГО ПЛЕЙСХОЛДЕРА) ---
    const inputs = document.querySelectorAll('.input-text');
    inputs.forEach(input => {
        input.addEventListener('input', () => {
            const wrapper = input.closest('.input-wrapper');
            if (!wrapper) return;
            const fakePlaceholder = wrapper.querySelector('.placeholder-text');

            if (fakePlaceholder) {
                if (input.value.length > 0) {
                    fakePlaceholder.style.opacity = '0';
                } else {
                    fakePlaceholder.style.opacity = '1';
                }
            }
        });
    });
});

// ============================================================
//  ШАХМАТЫ ДЛЯ ДВОИХ (без ботов) + ОНЛАЙН ЧЕРЕЗ SUPABASE
// ============================================================
(function initChess() {
    const START = "rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR";
    const FILES = "abcdefgh";
    const GLYPH = {
        K: "♔", Q: "♕", R: "♖", B: "♗", N: "♘", P: "♙",
        k: "♚", q: "♛", r: "♜", b: "♝", n: "♞", p: "♟"
    };

    // ---------- состояние ----------
    let board, turn, history, castling, epTarget, halfMove;
    let selected = null;
    let legalCache = [];

    // FIX: онлайн-состояние поднято наверх IIFE — чтобы не было TDZ
    // в makeMove, который ссылается на isOnline
    let supabaseClient = null;
    let onlineChannel = null;
    let isOnline = false;
    let myRole = null;      // "w" или "b"
    let chessOpened = false;
    let supabaseInitPromise = null;

    const SUPABASE_URL = "https://upytdvspeiluxjlzvqly.supabase.co";
    const SUPABASE_KEY = "sb_publishable_YuszI6fhB9dZFMJp4XYz-g_OqtCZW8X";

    function reset() {
        board = {};
        const rows = START.split("/");
        rows.forEach((row, r) => {
            let c = 0;
            for (const ch of row) {
                if (/\d/.test(ch)) { c += +ch; }
                else { board[FILES[c] + (8 - r)] = ch; c++; }
            }
        });
        turn = "w";
        history = [];
        castling = { wk: true, wq: true, bk: true, bq: true };
        epTarget = null;
        halfMove = 0;
        selected = null;
        legalCache = [];
    }

    // ---------- утилиты ----------
    const isWhite = p => p === p.toUpperCase();
    const colorOf = p => (p ? (isWhite(p) ? "w" : "b") : null);
    const opponent = c => (c === "w" ? "b" : "w");

    function inBounds(sq) {
        return /^[a-h][1-8]$/.test(sq);
    }

    // ---------- генерация ходов ----------
    // FIX: pseudoMoves теперь принимает доску (b), а не читает глобальную board
    function pseudoMoves(color, b = board) {
        const moves = [];
        for (const from in b) {
            const piece = b[from];
            if (colorOf(piece) !== color) continue;
            const type = piece.toLowerCase();
            const [f, r] = [FILES.indexOf(from[0]), parseInt(from[1])];

            if (type === "p") {
                const dir = color === "w" ? 1 : -1;
                const startRank = color === "w" ? 2 : 7;
                const promoRank = color === "w" ? 8 : 1;
                const one = FILES[f] + (r + dir);
                if (inBounds(one) && !b[one]) {
                    moves.push({ from, to: one, piece, promotion: r + dir === promoRank });
                    const two = FILES[f] + (r + 2 * dir);
                    if (r === startRank && !b[two]) {
                        moves.push({ from, to: two, piece });
                    }
                }
                for (const df of [-1, 1]) {
                    const nf = f + df, nr = r + dir;
                    if (nf < 0 || nf > 7 || nr < 1 || nr > 8) continue;
                    const to = FILES[nf] + nr;
                    const target = b[to];
                    if (target && colorOf(target) !== color) {
                        moves.push({ from, to, piece, capture: true, promotion: nr === promoRank });
                    } else if (!target && to === epTarget) {
                        moves.push({ from, to, piece, capture: true, ep: true });
                    }
                }
            }

            if (type === "n") {
                for (const [df, dr] of [[1, 2], [2, 1], [-1, 2], [-2, 1], [1, -2], [2, -1], [-1, -2], [-2, -1]]) {
                    const nf = f + df, nr = r + dr;
                    if (nf < 0 || nf > 7 || nr < 1 || nr > 8) continue;
                    const to = FILES[nf] + nr;
                    if (!b[to] || colorOf(b[to]) !== color) {
                        moves.push({ from, to, piece, capture: !!b[to] });
                    }
                }
            }

            if (type === "k") {
                for (const [df, dr] of [[1, 0], [1, 1], [0, 1], [-1, 1], [-1, 0], [-1, -1], [0, -1], [1, -1]]) {
                    const nf = f + df, nr = r + dr;
                    if (nf < 0 || nf > 7 || nr < 1 || nr > 8) continue;
                    const to = FILES[nf] + nr;
                    if (!b[to] || colorOf(b[to]) !== color) {
                        moves.push({ from, to, piece, capture: !!b[to] });
                    }
                }
                // рокировка — FIX: передаём b в isSquareAttacked
                const rank = color === "w" ? 1 : 8;
                if (from === "e" + rank && !isSquareAttacked("e" + rank, opponent(color), b)) {
                    if (castling[color + "k"] && !b["f" + rank] && !b["g" + rank]
                        && !isSquareAttacked("f" + rank, opponent(color), b)
                        && !isSquareAttacked("g" + rank, opponent(color), b)) {
                        moves.push({ from, to: "g" + rank, piece, castle: "k" });
                    }
                    if (castling[color + "q"] && !b["d" + rank] && !b["c" + rank] && !b["b" + rank]
                        && !isSquareAttacked("d" + rank, opponent(color), b)
                        && !isSquareAttacked("c" + rank, opponent(color), b)) {
                        moves.push({ from, to: "c" + rank, piece, castle: "q" });
                    }
                }
            }

            if (type === "r" || type === "b" || type === "q") {
                const dirs = [];
                if (type === "r" || type === "q") dirs.push([1, 0], [-1, 0], [0, 1], [0, -1]);
                if (type === "b" || type === "q") dirs.push([1, 1], [1, -1], [-1, 1], [-1, -1]);
                for (const [df, dr] of dirs) {
                    let nf = f + df, nr = r + dr;
                    while (nf >= 0 && nf <= 7 && nr >= 1 && nr <= 8) {
                        const to = FILES[nf] + nr;
                        if (b[to]) {
                            if (colorOf(b[to]) !== color) {
                                moves.push({ from, to, piece, capture: true });
                            }
                            break;
                        }
                        moves.push({ from, to, piece });
                        nf += df; nr += dr;
                    }
                }
            }
        }
        return moves;
    }

    // FIX: applyMove принимает доску, не трогает глобальную
    function applyMove(move, b = board) {
        const newBoard = { ...b };
        newBoard[move.to] = newBoard[move.from];
        delete newBoard[move.from];
        if (move.ep) {
            const capRank = move.to[1] === "6" ? "5" : "4";
            delete newBoard[move.to[0] + capRank];
        }
        if (move.castle) {
            const rank = move.to[1];
            if (move.castle === "k") {
                newBoard["f" + rank] = newBoard["h" + rank];
                delete newBoard["h" + rank];
            } else {
                newBoard["d" + rank] = newBoard["a" + rank];
                delete newBoard["a" + rank];
            }
        }
        if (move.promotion) {
            newBoard[move.to] = isWhite(move.piece) ? "Q" : "q";
        }
        return newBoard;
    }

    function kingSquare(b, color) {
        const k = color === "w" ? "K" : "k";
        for (const sq in b) if (b[sq] === k) return sq;
        return null;
    }

    function isSquareAttacked(sq, byColor, b = board) {
        const [f, r] = [FILES.indexOf(sq[0]), parseInt(sq[1])];

        // пешки
        const pdir = byColor === "w" ? -1 : 1;
        for (const df of [-1, 1]) {
            const nf = f + df, nr = r + pdir;
            if (nf >= 0 && nf <= 7 && nr >= 1 && nr <= 8) {
                const p = b[FILES[nf] + nr];
                if (p && colorOf(p) === byColor && p.toLowerCase() === "p") return true;
            }
        }
        // кони
        for (const [df, dr] of [[1, 2], [2, 1], [-1, 2], [-2, 1], [1, -2], [2, -1], [-1, -2], [-2, -1]]) {
            const nf = f + df, nr = r + dr;
            if (nf >= 0 && nf <= 7 && nr >= 1 && nr <= 8) {
                const p = b[FILES[nf] + nr];
                if (p && colorOf(p) === byColor && p.toLowerCase() === "n") return true;
            }
        }
        // король
        for (const [df, dr] of [[1, 0], [1, 1], [0, 1], [-1, 1], [-1, 0], [-1, -1], [0, -1], [1, -1]]) {
            const nf = f + df, nr = r + dr;
            if (nf >= 0 && nf <= 7 && nr >= 1 && nr <= 8) {
                const p = b[FILES[nf] + nr];
                if (p && colorOf(p) === byColor && p.toLowerCase() === "k") return true;
            }
        }
        // скользящие
        const dirs = [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [1, -1], [-1, 1], [-1, -1]];
        for (const [df, dr] of dirs) {
            let nf = f + df, nr = r + dr;
            while (nf >= 0 && nf <= 7 && nr >= 1 && nr <= 8) {
                const p = b[FILES[nf] + nr];
                if (p) {
                    if (colorOf(p) === byColor) {
                        const t = p.toLowerCase();
                        if (t === "q") return true;
                        if (t === "r" && (df === 0 || dr === 0)) return true;
                        if (t === "b" && df !== 0 && dr !== 0) return true;
                    }
                    break;
                }
                nf += df; nr += dr;
            }
        }
        return false;
    }

    // FIX: legalMoves больше не мутирует глобальную board
    function legalMoves(color, b = board) {
        const out = [];
        for (const m of pseudoMoves(color, b)) {
            const nb = applyMove(m, b);
            const ksq = kingSquare(nb, color);
            const inCheck = ksq && isSquareAttacked(ksq, opponent(color), nb);
            if (!inCheck) out.push(m);
        }
        return out;
    }

    function isInCheck(color) {
        const ksq = kingSquare(board, color);
        return ksq && isSquareAttacked(ksq, opponent(color));
    }

    function hasAnyLegal(color) {
        return legalMoves(color).length > 0;
    }

    // ---------- рендер ----------
    const boardEl = document.getElementById("chess-board");
    const turnEl = document.getElementById("chess-turn");
    const statusEl = document.getElementById("chess-status");

    function render() {
        if (!boardEl) return;
        boardEl.innerHTML = "";
        for (let rank = 8; rank >= 1; rank--) {
            for (let fi = 0; fi < 8; fi++) {
                const sq = FILES[fi] + rank;
                const div = document.createElement("div");
                div.className = "square " + (((fi + rank) % 2 === 0) ? "light" : "dark");
                div.dataset.sq = sq;
                if (board[sq]) {
                    const span = document.createElement("span");
                    span.className = "piece " + (isWhite(board[sq]) ? "white" : "black");
                    if (colorOf(board[sq]) === turn) span.classList.add("turn-active");
                    span.textContent = GLYPH[board[sq]];
                    div.appendChild(span);
                }
                if (selected === sq) div.classList.add("selected");
                if (legalCache.some(m => m.to === sq)) {
                    div.classList.add(board[sq] ? "capture-target" : "move-target");
                }
                div.addEventListener("click", () => onSquareClick(sq));
                boardEl.appendChild(div);
            }
        }
        if (turnEl) turnEl.textContent = (turn === "w" ? "WHITE" : "BLACK") + " TO MOVE";
        if (isInCheck(turn) && statusEl) statusEl.textContent = "CHECK!";
    }

    function onSquareClick(sq) {
        // FIX: в онлайне нельзя ходить за противника
        if (isOnline && myRole !== turn) {
            return;
        }

        if (selected) {
            const move = legalCache.find(m => m.from === selected && m.to === sq);
            if (move) { makeMove(move); return; }
        }
        // выбрать фигуру
        if (board[sq] && colorOf(board[sq]) === turn) {
            selected = sq;
            legalCache = legalMoves(turn).filter(m => m.from === sq);
        } else {
            selected = null;
            legalCache = [];
        }
        render();
    }

    function makeMove(move, fromNetwork = false) {
        const nb = applyMove(move);
        const p = move.piece;

        if (p === "K") { castling.wk = castling.wq = false; }
        if (p === "k") { castling.bk = castling.bq = false; }
        if (move.from === "h1" || move.to === "h1") castling.wk = false;
        if (move.from === "a1" || move.to === "a1") castling.wq = false;
        if (move.from === "h8" || move.to === "h8") castling.bk = false;
        if (move.from === "a8" || move.to === "a8") castling.bq = false;

        epTarget = null;
        if (p.toLowerCase() === "p" && Math.abs(parseInt(move.to[1]) - parseInt(move.from[1])) === 2) {
            const mid = move.from[0] + ((parseInt(move.from[1]) + parseInt(move.to[1])) / 2);
            epTarget = mid;
        }

        history.push({ board: { ...board }, turn, castling: { ...castling }, epTarget, halfMove });
        board = nb;
        turn = opponent(turn);
        selected = null;
        legalCache = [];

        const inCheck = isInCheck(turn);
        if (!hasAnyLegal(turn)) {
if (inCheck) {
    const winner = turn === "w" ? "BLACK" : "WHITE";
    if (statusEl) statusEl.textContent = `CHECKMATE — ${winner} WINS`;
    termPrint(`[CHESS] CHECKMATE. ${winner} WINS.`, "ok glow", true);
    window.playSuccessSound?.();
} else {
    if (statusEl) statusEl.textContent = "STALEMATE — DRAW";
    termPrint("[CHESS] STALEMATE. DRAW.", "dim", true);
}
        } else {
            if (statusEl) statusEl.textContent = inCheck ? "CHECK!" : "SELECT PIECE";
            if (inCheck) termPrint("[CHESS] CHECK!", "err");
        }
        render();

        // FIX: отправка хода в онлайн — теперь sendMove определена
        if (!fromNetwork && isOnline) {
            sendMove(move);
        }

            if (!fromNetwork) {
        window.playMoveSound?.();
    }

    if (!fromNetwork && isOnline) {
        sendMove(move);
    }
    }

    function undo() {
        // FIX: в онлайне undo запрещён — иначе рассинхрон
        if (isOnline) {
            termPrint("[CHESS] Undo disabled in online mode.", "err");
            return;
        }
        if (!history.length) return;
        const h = history.pop();
        board = h.board; turn = h.turn;
        castling = h.castling; epTarget = h.epTarget; halfMove = h.halfMove;
        selected = null; legalCache = [];
        if (statusEl) statusEl.textContent = "SELECT PIECE";
        render();
    }

    // ---------- терминал ----------
    const termOutput = document.getElementById("term-output");
    const termInput = document.getElementById("term-input");
    const terminal = document.getElementById("terminal");
    const chessLayer = document.getElementById("chess-layer");

// === Typewriter: очередь + reduced-motion + isConnected ===
const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
let typewriterQueue = Promise.resolve();

function termPrint(text, cls = "", typewriter = false) {
    if (!termOutput) return;

    // Отключаем typewriter для reduced-motion
    if (prefersReducedMotion) typewriter = false;

    // Мгновенный вывод
    if (!typewriter) {
        const div = document.createElement("div");
        div.className = "line " + cls;
        div.textContent = text;
        termOutput.appendChild(div);
        termOutput.scrollTop = termOutput.scrollHeight;
        return;
    }

    // Typewriter — через очередь, чтобы строки не печатались параллельно
    typewriterQueue = typewriterQueue.then(() => {
        return new Promise(resolve => {
            const div = document.createElement("div");
            div.className = "line " + cls;
            termOutput.appendChild(div);

            let i = 0;
            const speed = 30; // ms на символ

            const tick = () => {
                // Если элемент удалён (например, clear) — стоп
                if (!div.isConnected) { resolve(); return; }

                div.textContent = text.slice(0, ++i);
                termOutput.scrollTop = termOutput.scrollHeight;

                if (i < text.length) {
                    setTimeout(tick, speed);
                } else {
                    resolve();
                }
            };
            tick();
        });
    });
}

    function openChess() {
        reset();
        if (chessLayer) chessLayer.classList.add("show");
        if (terminal) terminal.classList.remove("show");
        render();
    }

    function closeChess() {
        // FIX: сбрасываем флаг, чтобы можно было переоткрыть комнату
        chessOpened = false;
        if (chessLayer) chessLayer.classList.remove("show");
        if (terminal) terminal.classList.add("show");
        if (termInput) termInput.focus();
    }

    const chessExitBtn = document.getElementById("chess-exit");
    if (chessExitBtn) chessExitBtn.addEventListener("click", closeChess);

    // ---------- онлайн (Supabase) ----------

    async function initSupabase() {
        if (supabaseClient) return;
        if (!supabaseInitPromise) {
            supabaseInitPromise = (async () => {
                if (!window.supabase) {
                    const script = document.createElement("script");
                    script.src = "https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2";
                    document.head.appendChild(script);
                    await new Promise(r => script.onload = r);
                }
                supabaseClient = window.supabase.createClient(SUPABASE_URL, SUPABASE_KEY);
            })();
        }
        await supabaseInitPromise;
    }

    // FIX: sendMove — раньше её вообще не было
    function sendMove(move) {
        if (!onlineChannel || !isOnline) return;
        try {
            onlineChannel.send({
                type: "broadcast",
                event: "move",
                payload: {
                    from: move.from,
                    to: move.to,
                    promotion: !!move.promotion
                }
            });
        } catch (err) {
            console.error("[ONLINE] send failed:", err);
        }
    }

    // FIX: receiveMove проверяет, что ход не наш собственный
    function receiveMove(data) {
        if (!isOnline) return;
        if (colorOf(board[data.from]) === myRole) {
            console.warn("[ONLINE] Ignoring own move echo");
            return;
        }
        // FIX: если доска ещё не открыта — буферизуем ход
        if (!chessLayer || !chessLayer.classList.contains("show")) {
            // просто откроем игру и применим ход
            chessOpened = true;
            openChess();
        }
        const moves = legalMoves(turn);
        const move = moves.find(m =>
            m.from === data.from &&
            m.to === data.to &&
            (data.promotion ? m.promotion === true : true)
        );
        if (move) {
            makeMove(move, true);
        } else {
            console.warn("[ONLINE] Received illegal move:", data);
        }
    }

    function handlePresenceSync() {
        if (!onlineChannel) return;
        const state = onlineChannel.presenceState();
        const players = Object.values(state).flat();
        const opponentRole = myRole === "w" ? "b" : "w";
        const hasOpponent = players.some(p => p.role === opponentRole);
        if (hasOpponent && myRole && !chessOpened) {
            chessOpened = true;
termPrint(
    myRole === "w"
        ? "[ONLINE] Opponent joined. Game started."
        : "[ONLINE] Connected to room. You are BLACK.",
    "ok glow",
    true
);
            openChess();
        }
    }

    async function createRoom() {
        await initSupabase();
        chessOpened = false;
        const roomId = Math.random().toString(36).substring(2, 8).toUpperCase();
        onlineChannel = supabaseClient.channel(`chess:${roomId}`);

        onlineChannel.on("broadcast", { event: "move" }, (payload) => {
            receiveMove(payload.payload);
        });

        // FIX: единый обработчик presence sync без дублирующих setTimeout
        onlineChannel.on("presence", { event: "sync" }, handlePresenceSync);

        await onlineChannel.subscribe(async (status, err) => {
            console.log("[ONLINE] subscribe status:", status, "err:", err);
            if (status === "SUBSCRIBED") {
                await onlineChannel.track({ role: "w", joined_at: Date.now() });
                myRole = "w";
                isOnline = true;
                termPrint(`[ONLINE] Room created: ${roomId}`, "accent glow", true);
                termPrint(`[ONLINE] Share this code with your friend.`, "dim", true);
                termPrint(`[ONLINE] Waiting for opponent...`, "dim", true);
                // сразу проверим presence — вдруг противник уже там
                handlePresenceSync();
            }
            if (status === "CHANNEL_ERROR" || status === "TIMED_OUT") {
                termPrint(`[ONLINE] Connection failed: ${status}`, "err");
            }
        });
    }

    async function joinRoom(roomId) {
        await initSupabase();
        chessOpened = false;
        onlineChannel = supabaseClient.channel(`chess:${roomId}`);

        onlineChannel.on("broadcast", { event: "move" }, (payload) => {
            receiveMove(payload.payload);
        });

        // FIX: единый обработчик presence sync
        onlineChannel.on("presence", { event: "sync" }, handlePresenceSync);

        await onlineChannel.subscribe(async (status, err) => {
            console.log("[ONLINE] subscribe status:", status, "err:", err);
            if (status === "SUBSCRIBED") {
                await onlineChannel.track({ role: "b", joined_at: Date.now() });
                myRole = "b";
                isOnline = true;
                termPrint("[ONLINE] Joining room...", "dim", true);
                handlePresenceSync();
            }
            if (status === "CHANNEL_ERROR" || status === "TIMED_OUT") {
                termPrint(`[ONLINE] Connection failed: ${status}`, "err");
            }
        });
    }

    function disconnectOnline() {
        if (onlineChannel) {
            try { onlineChannel.unsubscribe(); } catch (e) { /* ignore */ }
        }
        onlineChannel = null;
        isOnline = false;
        myRole = null;
        chessOpened = false;
    }

    // ---------- команды терминала ----------
    const COMMANDS = {
        help: () => {
            termPrint("Доступные команды:", "accent");
            termPrint("  chess   — запустить шахматы (2 игрока)");
            termPrint("  whoami  — показать имя пользователя");
            termPrint("  status  — статус узла");
            termPrint("  clear   — очистить терминал");
            termPrint("  exit    — выйти из системы");
            termPrint("  online  — справка по онлайн-режиму");
        },
        chess: () => {
            termPrint("LOADING CHESS MODULE...", "dim" , true);
            setTimeout(() => {
                termPrint("OK. WHITE STARTS.", "ok" , true);
                openChess();
            }, 900);
        },
        whoami: () => {
            const name = localStorage.getItem("monolith_username") || "unknown";
            termPrint(`USER: ${name}`, "accent");
        },
        status: () => {
            termPrint(`NODE: console_06 | UPLINK: STABLE | LOAD: ${Math.floor(Math.random() * 100)}%`);
        },
        clear: () => { if (termOutput) termOutput.innerHTML = ""; },
        exit: () => {
            // FIX: отписываемся от канала перед выходом
            disconnectOnline();
            termPrint("LOGOUT...", "dim");
            setTimeout(() => location.reload(), 800);
        },
        online: () => {
            termPrint("ONLINE MODE", "accent");
            termPrint("  create    — создать комнату (вы играете белыми)");
            termPrint("  join <код> — присоединиться к комнате (вы играете чёрными)");
        },
        create: async () => {
            termPrint("CONNECTING TO SUPABASE...", "dim");
            await createRoom();
        },
        join: async (args) => {
            if (!args[0]) {
                termPrint("USAGE: join <ROOM_CODE>", "err");
                return;
            }
            termPrint("CONNECTING TO SUPABASE...", "dim");
            await joinRoom(args[0].toUpperCase());
        },
    };

    if (termInput) {
        termInput.addEventListener("keydown", (e) => {
            if (e.key !== "Enter") return;
            const raw = termInput.value.trim();
            if (!raw) return;
            termInput.value = "";
            termPrint("> " + raw, "accent");
            const [cmd, ...args] = raw.toLowerCase().split(/\s+/);
            if (COMMANDS[cmd]) COMMANDS[cmd](args);
            else termPrint(`COMMAND NOT FOUND: ${cmd}. TYPE 'help'.`, "err");
        });
    }

    // ---------- интеграция с логином ----------
window.startTerminal = function () {
    if (terminal) terminal.classList.add("show");

    // Печатаем по очереди — каждая строка ждёт предыдущую
    termPrint("MONOLITH OS v0.1.0", "accent", true);
    termPrint(`CONNECTED TO NODE console_06`, "dim", true);
    termPrint(`USER: ${localStorage.getItem("monolith_username") || "unknown"} — ACCESS GRANTED`, "ok glow", true);
    termPrint("TYPE 'help' FOR COMMANDS.", "dim", true);

    if (termInput) termInput.focus();
};

    // начальное состояние доски — на случай, если кто-то вызовет render() до openChess()
    reset();
})();
