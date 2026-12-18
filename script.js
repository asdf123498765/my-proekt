document.addEventListener("DOMContentLoaded", () => {
    // --- 1. ЗАПУСК ПРЕЛОАДЕРА (ЛОГОТИПА) ---
    const preloader = document.getElementById("preloader");
    const logo = preloader.querySelector(".logo");
    const els = preloader.querySelectorAll(".element");
    const textLogo = preloader.querySelector(".text");

    // Делаем контейнер лого видимым
    logo.style.opacity = "1";

    // Поочередное появление элементов (сверху вниз)
    els.forEach((el, index) => {
        setTimeout(() => {
            el.classList.add("show");
        }, index * 100); // 0ms, 100ms, 200ms
    });

    // Появление текста (после 3 элементов: 200ms + 200ms запас = 400ms)
    setTimeout(() => {
        textLogo.classList.add("show");
    }, 400);

    // Исчезновение прелоадера
    // Текст появился на 400ms + ждем 400ms (задержка) + 800ms (плавное исчезновение) = ~1600ms
    // Дадим чуть больше времени, чтобы пользователь насладился логотипом
    setTimeout(() => {
        preloader.classList.add("hide");
        
        // Удаляем прелоадер из DOM полностью после исчезновения,
        // чтобы он не блокировал клики (хотя pointer-events: none уже стоит)
        setTimeout(() => {
            preloader.remove();
            // --- ЗАПУСКАЕМ ОСТАЛЬНУЮ АНИМАЦИЮ САЙТА ---
            startSiteAnimations(); 
        }, 800);
    }, 2000); // Логотип висит 2 секунды и потом исчезает

    // --- 2. АНИМАЦИИ САМОГО САЙТА (ВЫНЕСЕНЫ В ФУНКЦИЮ) ---
    function startSiteAnimations() {
        const phase1 = document.getElementById("phase-1");
        const phase2 = document.getElementById("phase-2-stripes");
        const phase3 = document.getElementById("phase-3-form");
        const sideMenu = document.getElementById("side-menu");
        const verticalText = document.querySelector(".vertical-text");
        const usernameInput = document.getElementById("username-input");

        // 200ms — phase-1 гаснет, полосы + меню появляются
        setTimeout(() => {
            phase1.style.opacity = "0";
            phase2.classList.add("show");
            sideMenu.classList.add("show");
        }, 200);

        // 300ms — полосы гаснут, форма появляется
        setTimeout(() => {
            phase2.style.opacity = "0";
            phase3.classList.add("show");
            verticalText.classList.add("show");
            
            // Анимация элементов формы
            const groups = document.querySelectorAll('.reveal-group');
            const btn = document.querySelector('.reveal-btn');

            groups.forEach((group, index) => {
                setTimeout(() => {
                    group.classList.add('show');
                    setTimeout(() => {
                        const textEl = group.querySelector('.text-reveal');
                        const placeholderEl = group.querySelector('.placeholder-text, .input-value');
                        textEl.classList.add('show');
                        if (placeholderEl) placeholderEl.classList.add('show');
                        
                        group.classList.add('flicker');
                        group.addEventListener('animationend', () => {
                            group.classList.remove('flicker');
                        }, { once: true });
                    }, 166);
                }, index * 360);
            });

            const btnDelay = groups.length * 100 + 100;
            setTimeout(() => {
                btn.classList.add('show');
                setTimeout(() => {
                    btn.querySelector('.text-reveal').classList.add('show');
                    btn.classList.add('flicker');
                    btn.addEventListener('animationend', () => {
                        btn.classList.remove('flicker');
                    }, { once: true });
                }, 100);
            }, btnDelay);

            setTimeout(() => usernameInput.focus(), 800);
        }, 400);
    }

    // --- 3. ЛОГИКА РЕГИСТРАЦИИ ---
    const loginBtn = document.getElementById("login-btn");
    const usernameInput = document.getElementById("username-input");

    loginBtn.addEventListener("click", () => {
        const username = usernameInput.value.trim();

        
        if (username === "") {
    if (typeof window.startTerminal === "function") window.startTerminal();
    return;
}

        // Сохраняем имя
        localStorage.setItem("monolith_username", username);

        // Меняем кнопку
        loginBtn.innerText = "ACCESS GRANTED";
        loginBtn.style.backgroundColor = "white";
        loginBtn.style.color = "#ff6600";

        // Получаем элементы для анимации выхода
        const rightPanel = document.getElementById("right-panel");
        const verticalText = document.querySelector(".vertical-text");
        const blackBar = document.querySelector(".right-black-bar");
        const crosshair = document.querySelector(".crosshair");
        const sideMenu = document.getElementById("side-menu"); // Это scroll-container

        // Запускаем анимацию выхода через 600ms (чтобы пользователь увидел "ACCESS GRANTED")
        // Запускаем анимацию выхода через 600ms
        setTimeout(() => {
            // Добавляем класс .exit всем элементам
            rightPanel.classList.add("exit");
            verticalText.classList.add("exit");
            blackBar.classList.add("exit");
            crosshair.classList.add("exit");
            sideMenu.classList.add("exit");
            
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

    // --- 4. ЛОГИКА ДЛЯ ИНПУТОВ (СКРЫТИЕ ФЕЙКОВОГО ПЛЕЙСХОЛДЕРА) ---
    const inputs = document.querySelectorAll('.input-text');
    inputs.forEach(input => {
        input.addEventListener('input', () => {
            const wrapper = input.closest('.input-wrapper');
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
//  ШАХМАТЫ ДЛЯ ДВОИХ (без ботов)
// ============================================================
(function initChess() {
    const START = "rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR";
    const FILES = "abcdefgh";
    const GLYPH = {
        K:"♔", Q:"♕", R:"♖", B:"♗", N:"♘", P:"♙",
        k:"♚", q:"♛", r:"♜", b:"♝", n:"♞", p:"♟"
    };

    // ---------- состояние ----------
    let board, turn, history, castling, epTarget, halfMove;
    let selected = null;
    let legalCache = [];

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
    // Возвращает массив {from, to, piece, capture, promotion?, castle?, ep?}
    function pseudoMoves(color) {
        const moves = [];
        for (const from in board) {
            const piece = board[from];
            if (colorOf(piece) !== color) continue;
            const type = piece.toLowerCase();
            const [f, r] = [FILES.indexOf(from[0]), parseInt(from[1])];
            if (type === "p") {
                const dir = color === "w" ? 1 : -1;
                const startRank = color === "w" ? 2 : 7;
                const promoRank = color === "w" ? 8 : 1;
                const one = FILES[f] + (r + dir);
                if (inBounds(one) && !board[one]) {
                    moves.push({ from, to: one, piece, promotion: r + dir === promoRank });
                    const two = FILES[f] + (r + 2 * dir);
                    if (r === startRank && !board[two]) {
                        moves.push({ from, to: two, piece });
                    }
                }
                for (const df of [-1, 1]) {
                    const nf = f + df, nr = r + dir;
                    if (nf < 0 || nf > 7 || nr < 1 || nr > 8) continue;
                    const to = FILES[nf] + nr;
                    const target = board[to];
                    if (target && colorOf(target) !== color) {
                        moves.push({ from, to, piece, capture: true, promotion: nr === promoRank });
                    } else if (!target && to === epTarget) {
                        moves.push({ from, to, piece, capture: true, ep: true });
                    }
                }
            }
            if (type === "n") {
                for (const [df, dr] of [[1,2],[2,1],[-1,2],[-2,1],[1,-2],[2,-1],[-1,-2],[-2,-1]]) {
                    const nf = f + df, nr = r + dr;
                    if (nf < 0 || nf > 7 || nr < 1 || nr > 8) continue;
                    const to = FILES[nf] + nr;
                    if (!board[to] || colorOf(board[to]) !== color) {
                        moves.push({ from, to, piece, capture: !!board[to] });
                    }
                }
            }
            if (type === "k") {
                for (const [df, dr] of [[1,0],[1,1],[0,1],[-1,1],[-1,0],[-1,-1],[0,-1],[1,-1]]) {
                    const nf = f + df, nr = r + dr;
                    if (nf < 0 || nf > 7 || nr < 1 || nr > 8) continue;
                    const to = FILES[nf] + nr;
                    if (!board[to] || colorOf(board[to]) !== color) {
                        moves.push({ from, to, piece, capture: !!board[to] });
                    }
                }
                // рокировка
                const rank = color === "w" ? 1 : 8;
                if (from === "e" + rank && !isSquareAttacked("e" + rank, opponent(color))) {
                    if (castling[color + "k"] && !board["f" + rank] && !board["g" + rank]
                        && !isSquareAttacked("f" + rank, opponent(color))
                        && !isSquareAttacked("g" + rank, opponent(color))) {
                        moves.push({ from, to: "g" + rank, piece, castle: "k" });
                    }
                    if (castling[color + "q"] && !board["d" + rank] && !board["c" + rank] && !board["b" + rank]
                        && !isSquareAttacked("d" + rank, opponent(color))
                        && !isSquareAttacked("c" + rank, opponent(color))) {
                        moves.push({ from, to: "c" + rank, piece, castle: "q" });
                    }
                }
            }
            if (type === "r" || type === "b" || type === "q") {
                const dirs = [];
                if (type === "r" || type === "q") dirs.push([1,0],[-1,0],[0,1],[0,-1]);
                if (type === "b" || type === "q") dirs.push([1,1],[1,-1],[-1,1],[-1,-1]);
                for (const [df, dr] of dirs) {
                    let nf = f + df, nr = r + dr;
                    while (nf >= 0 && nf <= 7 && nr >= 1 && nr <= 8) {
                        const to = FILES[nf] + nr;
                        if (board[to]) {
                            if (colorOf(board[to]) !== color) {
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

    function applyMove(move) {
        const newBoard = { ...board };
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
        for (const [df, dr] of [[1,2],[2,1],[-1,2],[-2,1],[1,-2],[2,-1],[-1,-2],[-2,-1]]) {
            const nf = f + df, nr = r + dr;
            if (nf >= 0 && nf <= 7 && nr >= 1 && nr <= 8) {
                const p = b[FILES[nf] + nr];
                if (p && colorOf(p) === byColor && p.toLowerCase() === "n") return true;
            }
        }
        // король
        for (const [df, dr] of [[1,0],[1,1],[0,1],[-1,1],[-1,0],[-1,-1],[0,-1],[1,-1]]) {
            const nf = f + df, nr = r + dr;
            if (nf >= 0 && nf <= 7 && nr >= 1 && nr <= 8) {
                const p = b[FILES[nf] + nr];
                if (p && colorOf(p) === byColor && p.toLowerCase() === "k") return true;
            }
        }
        // скользящие
        const dirs = [[1,0],[-1,0],[0,1],[0,-1],[1,1],[1,-1],[-1,1],[-1,-1]];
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

    function legalMoves(color, b = board) {
        const out = [];
        for (const m of pseudoMoves(color)) {
            const nb = applyMove(m);
            // временно подменяем доску для проверки шаха
            const saved = board;
            board = nb;
            const ksq = kingSquare(nb, color);
            const inCheck = ksq && isSquareAttacked(ksq, opponent(color), nb);
            board = saved;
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
        turnEl.textContent = (turn === "w" ? "WHITE" : "BLACK") + " TO MOVE";
        if (isInCheck(turn)) statusEl.textContent = "CHECK!";
    }

    function onSquareClick(sq) {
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
        // обновляем castling
        const p = move.piece;
        if (p === "K") { castling.wk = castling.wq = false; }
        if (p === "k") { castling.bk = castling.bq = false; }
        if (move.from === "h1" || move.to === "h1") castling.wk = false;
        if (move.from === "a1" || move.to === "a1") castling.wq = false;
        if (move.from === "h8" || move.to === "h8") castling.bk = false;
        if (move.from === "a8" || move.to === "a8") castling.bq = false;
        // en passant target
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

        // статус
        const inCheck = isInCheck(turn);
        if (!hasAnyLegal(turn)) {
            if (inCheck) {
                const winner = turn === "w" ? "BLACK" : "WHITE";
                statusEl.textContent = `CHECKMATE — ${winner} WINS`;
                termPrint(`[CHESS] CHECKMATE. ${winner} WINS.`, "ok");
            } else {
                statusEl.textContent = "STALEMATE — DRAW";
                termPrint("[CHESS] STALEMATE. DRAW.", "dim");
            }
        } else {
            statusEl.textContent = inCheck ? "CHECK!" : "SELECT PIECE";
            if (inCheck) termPrint("[CHESS] CHECK!", "err");
        }
        render();

            if (!fromNetwork && isOnline) {
        sendMove(move);
    }
    }

    function undo() {
        if (!history.length) return;
        const h = history.pop();
        board = h.board; turn = h.turn;
        castling = h.castling; epTarget = h.epTarget; halfMove = h.halfMove;
        selected = null; legalCache = [];
        statusEl.textContent = "SELECT PIECE";
        render();
    }

    // ---------- терминал ----------
    const termOutput = document.getElementById("term-output");
    const termInput = document.getElementById("term-input");
    const terminal = document.getElementById("terminal");
    const chessLayer = document.getElementById("chess-layer");

    function termPrint(text, cls = "") {
        const div = document.createElement("div");
        div.className = "line " + cls;
        div.textContent = text;
        termOutput.appendChild(div);
        termOutput.scrollTop = termOutput.scrollHeight;
    }

    function openChess() {
        reset();
        chessLayer.classList.add("show");
        terminal.classList.remove("show");
        render();
    }
    function closeChess() {
        chessLayer.classList.remove("show");
        terminal.classList.add("show");
        termInput.focus();
    }

    document.getElementById("chess-exit").addEventListener("click", closeChess);

    // ---------- команды терминала ----------
    const COMMANDS = {
        help: () => {
            termPrint("Доступные команды:", "accent");
            termPrint("  chess   — запустить шахматы (2 игрока)");
            termPrint("  whoami  — показать имя пользователя");
            termPrint("  status  — статус узла");
            termPrint("  clear   — очистить терминал");
            termPrint("  exit    — выйти из системы");
        },
        chess: () => {
            termPrint("LOADING CHESS MODULE...", "dim");
            setTimeout(() => {
                termPrint("OK. WHITE STARTS.", "ok");
                openChess();
            }, 600);
        },
        whoami: () => {
            const name = localStorage.getItem("monolith_username") || "unknown";
            termPrint(`USER: ${name}`, "accent");
        },
        status: () => {
            termPrint(`NODE: console_06 | UPLINK: STABLE | LOAD: ${Math.floor(Math.random()*100)}%`);
        },
        clear: () => { termOutput.innerHTML = ""; },
        exit: () => {
            termPrint("LOGOUT...", "dim");
            setTimeout(() => location.reload(), 800);
        },
        online: () => {
    termPrint("ONLINE MODE", "accent");
    termPrint("  create  — создать комнату (вы играете белыми)");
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

    // ---------- интеграция с логином ----------
    // Когда логин прошёл и анимация выхода отработала — показать терминал
    window.startTerminal = function () {
        terminal.classList.add("show");
        termPrint("MONOLITH OS v0.1.0", "accent");
        termPrint(`CONNECTED TO NODE console_06`, "dim");
        termPrint(`USER: ${localStorage.getItem("monolith_username") || "unknown"} — ACCESS GRANTED`, "ok");
        termPrint("TYPE 'help' FOR COMMANDS.", "dim");
        termInput.focus();
    };
    const SUPABASE_URL = "https://upytdvspeiluxjlzvqly.supabase.co";
const SUPABASE_KEY = "sb_publishable_YuszI6fhB9dZFMJp4XYz-g_OqtCZW8X";

let supabaseClient = null;
let onlineChannel = null;
let isOnline = false;
let myRole = null; // "w" или "b"

async function initSupabase() {
    if (!window.supabase) {
        // Динамически загружаем supabase-js
        const script = document.createElement("script");
        script.src = "https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2";
        document.head.appendChild(script);
        await new Promise(r => script.onload = r);
    }
    supabaseClient = window.supabase.createClient(SUPABASE_URL, SUPABASE_KEY);
}

// Создать комнату (создатель играет белыми)
// Создать комнату (создатель играет белыми)
let chessOpened = false;

async function createRoom() {
    await initSupabase();
    chessOpened = false;
    const roomId = Math.random().toString(36).substring(2, 8).toUpperCase();
    onlineChannel = supabaseClient.channel(`chess:${roomId}`);

    onlineChannel.on("broadcast", { event: "move" }, (payload) => {
        receiveMove(payload.payload);
    });

    onlineChannel.on("presence", { event: "sync" }, () => {
        const state = onlineChannel.presenceState();
        const players = Object.values(state).flat();
        const hasOpponent = players.some(p => p.role === "b");
        if (hasOpponent && myRole === "w" && !chessOpened) {
            chessOpened = true;
            termPrint("[ONLINE] Opponent joined. Game started.", "ok");
            openChess();
        }
    });

    await onlineChannel.subscribe(async (status, err) => {
        console.log("[ONLINE] subscribe status:", status, "err:", err);
        if (status === "SUBSCRIBED") {
            await onlineChannel.track({ role: "w", joined_at: Date.now() });
            myRole = "w";
            isOnline = true;
            termPrint(`[ONLINE] Room created: ${roomId}`, "accent");
            termPrint(`[ONLINE] Share this code with your friend.`, "dim");
            termPrint(`[ONLINE] Waiting for opponent...`, "dim");
        }
        if (status === "CHANNEL_ERROR" || status === "TIMED_OUT") {
            termPrint(`[ONLINE] Connection failed: ${status}`, "err");
        }
    });
}

// Присоединиться к комнате (присоединившийся играет чёрными)
async function joinRoom(roomId) {
    await initSupabase();
    chessOpened = false;
    onlineChannel = supabaseClient.channel(`chess:${roomId}`);

    onlineChannel.on("broadcast", { event: "move" }, (payload) => {
        receiveMove(payload.payload);
    });

    onlineChannel.on("presence", { event: "sync" }, () => {
        const state = onlineChannel.presenceState();
        const players = Object.values(state).flat();
        const hasOpponent = players.some(p => p.role === "w");
        if (hasOpponent && myRole === "b" && !chessOpened) {
            chessOpened = true;
            termPrint("[ONLINE] Connected to room. You are BLACK.", "ok");
            openChess();
        }
    });

    await onlineChannel.subscribe(async (status, err) => {
        console.log("[ONLINE] subscribe status:", status, "err:", err);
        if (status === "SUBSCRIBED") {
            await onlineChannel.track({ role: "b", joined_at: Date.now() });
            myRole = "b";
            isOnline = true;
            termPrint("[ONLINE] Joining room...", "dim");
        }
        if (status === "CHANNEL_ERROR" || status === "TIMED_OUT") {
            termPrint(`[ONLINE] Connection failed: ${status}`, "err");
        }
    });
}

// Отправить ход
function sendMove(move) {
    if (!isOnline || !onlineChannel) return;
    onlineChannel.send({
        type: "broadcast",
        event: "move",
        payload: {
            from: move.from,
            to: move.to,
            promotion: move.promotion || false,
            castle: move.castle || null,
            ep: move.ep || false
        }
    });
}

// Получить ход соперника и выполнить его
function receiveMove(data) {
    if (!isOnline) return;
    // Принимаем только ход соперника (соперник = текущий turn)
    if (myRole === turn) return; // Сейчас наш ход — игнорируем (защита от дублей)

    const moves = legalMoves(turn);
    const move = moves.find(m =>
        m.from === data.from &&
        m.to === data.to &&
        (data.promotion ? m.promotion : true)
    );
    if (move) {
        makeMove(move, true); // true = не отправлять обратно
    }
}

})();

// ============================================================
//  ОНЛАЙН-РЕЖИМ (Supabase Realtime)
// ============================================================
