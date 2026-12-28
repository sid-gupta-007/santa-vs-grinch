// Santa vs Grinch - 8-bit Top-Down Browser Game
// Pure HTML5 Canvas + Web Audio API 8-bit Sound Effects & Christmas Chiptune BGM

class SoundFX {
    constructor() {
        this.ctx = null;
        this.bgmInterval = null;
        this.isMuted = false;
    }

    init() {
        if (!this.ctx) {
            const AudioContext = window.AudioContext || window.webkitAudioContext;
            if (AudioContext) {
                this.ctx = new AudioContext();
            }
        }
        if (this.ctx && this.ctx.state === 'suspended') {
            this.ctx.resume().then(() => {
                console.log("AudioContext resumed successfully");
            });
        }
    }

    playCollect() {
        this.init();
        if (!this.ctx || this.isMuted) return;
        try {
            const now = this.ctx.currentTime;
            const osc = this.ctx.createOscillator();
            const gain = this.ctx.createGain();
            osc.type = 'square';
            osc.frequency.setValueAtTime(523.25, now); // C5
            osc.frequency.setValueAtTime(659.25, now + 0.06); // E5
            osc.frequency.setValueAtTime(783.99, now + 0.12); // G5
            
            gain.gain.setValueAtTime(0.08, now);
            gain.gain.exponentialRampToValueAtTime(0.001, now + 0.2);
            
            osc.connect(gain);
            gain.connect(this.ctx.destination);
            
            osc.start(now);
            osc.stop(now + 0.2);
        } catch(e) {}
    }

    playHit() {
        this.init();
        if (!this.ctx || this.isMuted) return;
        try {
            const now = this.ctx.currentTime;
            const osc = this.ctx.createOscillator();
            const gain = this.ctx.createGain();
            osc.type = 'sawtooth';
            osc.frequency.setValueAtTime(160, now);
            osc.frequency.exponentialRampToValueAtTime(40, now + 0.35);
            
            gain.gain.setValueAtTime(0.12, now);
            gain.gain.exponentialRampToValueAtTime(0.001, now + 0.35);
            
            osc.connect(gain);
            gain.connect(this.ctx.destination);
            
            osc.start(now);
            osc.stop(now + 0.35);
        } catch(e) {}
    }

    playWin() {
        this.init();
        if (!this.ctx || this.isMuted) return;
        try {
            const now = this.ctx.currentTime;
            const notes = [523.25, 587.33, 659.25, 698.46, 783.99, 880, 987.77, 1046.50];
            notes.forEach((freq, i) => {
                const osc = this.ctx.createOscillator();
                const gain = this.ctx.createGain();
                osc.type = 'square';
                osc.frequency.setValueAtTime(freq, now + i * 0.07);
                
                gain.gain.setValueAtTime(0.08, now + i * 0.07);
                gain.gain.exponentialRampToValueAtTime(0.001, now + i * 0.07 + 0.1);
                
                osc.connect(gain);
                gain.connect(this.ctx.destination);
                
                osc.start(now + i * 0.07);
                osc.stop(now + i * 0.07 + 0.1);
            });
        } catch(e) {}
    }

    startBGM() {
        this.init();
        if (this.bgmInterval || this.isMuted) return;

        // Jingle Bells joyful 8-bit melody sequence (frequencies in Hz, duration in beats)
        // D5, B4, A4, G4, D5 (Jingle bells, jingle all the way)
        const melody = [
            { f: 587.33, d: 0.25 }, { f: 587.33, d: 0.25 }, { f: 587.33, d: 0.5 },
            { f: 587.33, d: 0.25 }, { f: 587.33, d: 0.25 }, { f: 587.33, d: 0.5 },
            { f: 587.33, d: 0.25 }, { f: 783.99, d: 0.25 }, { f: 493.88, d: 0.375 }, { f: 523.25, d: 0.125 }, { f: 587.33, d: 1.0 },
            { f: 659.25, d: 0.25 }, { f: 659.25, d: 0.25 }, { f: 659.25, d: 0.375 }, { f: 659.25, d: 0.125 },
            { f: 659.25, d: 0.25 }, { f: 587.33, d: 0.25 }, { f: 587.33, d: 0.25 }, { f: 587.33, d: 0.125 }, { f: 587.33, d: 0.125 },
            { f: 587.33, d: 0.25 }, { f: 523.25, d: 0.25 }, { f: 523.25, d: 0.25 }, { f: 587.33, d: 0.25 }, { f: 659.25, d: 0.5 }, { f: 783.99, d: 0.5 }
        ];

        let noteIndex = 0;
        const tempo = 220; // ms per quarter beat

        const playNextNote = () => {
            if (this.isMuted || !this.ctx) return;
            try {
                const note = melody[noteIndex];
                const now = this.ctx.currentTime;
                const osc = this.ctx.createOscillator();
                const gain = this.ctx.createGain();
                
                osc.type = 'triangle'; // softer chip sound for BGM
                osc.frequency.setValueAtTime(note.f, now);
                
                const duration = note.d * (tempo / 1000) * 1.5;
                gain.gain.setValueAtTime(0.04, now);
                gain.gain.exponentialRampToValueAtTime(0.001, now + duration);
                
                osc.connect(gain);
                gain.connect(this.ctx.destination);
                
                osc.start(now);
                osc.stop(now + duration);
                
                noteIndex = (noteIndex + 1) % melody.length;
            } catch(e) {}
        };

        this.bgmInterval = setInterval(playNextNote, tempo * 0.75);
    }

    stopBGM() {
        if (this.bgmInterval) {
            clearInterval(this.bgmInterval);
            this.bgmInterval = null;
        }
    }
}

class Game {
    constructor() {
        this.canvas = null;
        this.ctx = null;
        this.width = 800;
        this.height = 600;
        
        this.state = 'START'; // START, PLAYING, GAMEOVER, WIN
        this.score = 0;
        this.lives = 3;
        this.level = 1;
        this.maxLevel = 4; // Expanded to 4 levels including levels/level4.js
        
        this.keys = {};
        this.sfx = new SoundFX();
        
        // Entities
        this.santa = {
            x: 100,
            y: 100,
            size: 24,
            speed: 210, // pixels per second
            invincibleTimer: 0
        };
        
        this.grinch = {
            x: 700,
            y: 500,
            size: 24,
            speed: 120 // pixels per second
        };
        
        this.gifts = [];
        this.totalGifts = 10;
        this.walls = [];
        this.snowflakes = [];
        
        this.lastTime = 0;
    }

    init() {
        this.canvas = document.getElementById('game-canvas');
        if (!this.canvas) return;
        this.ctx = this.canvas.getContext('2d');
        
        // UI elements
        const startBtn = document.getElementById('start-button');
        const restartBtn = document.getElementById('restart-button');
        const nextLevelBtn = document.getElementById('next-level-button');
        const playAgainWinBtn = document.getElementById('play-again-win-button');
        
        if (startBtn) {
            startBtn.addEventListener('click', (e) => {
                e.preventDefault();
                this.sfx.init();
                this.sfx.startBGM();
                this.startGame();
            });
        }
        if (restartBtn) {
            restartBtn.addEventListener('click', (e) => {
                e.preventDefault();
                this.sfx.init();
                this.sfx.startBGM();
                this.restartGame();
            });
        }
        if (nextLevelBtn) {
            nextLevelBtn.addEventListener('click', (e) => {
                e.preventDefault();
                this.sfx.init();
                this.sfx.startBGM();
                this.nextLevel();
            });
        }
        if (playAgainWinBtn) {
            playAgainWinBtn.addEventListener('click', (e) => {
                e.preventDefault();
                this.sfx.init();
                this.sfx.startBGM();
                this.restartGame();
            });
        }
        
        // Input listeners
        window.addEventListener('keydown', (e) => {
            this.keys[e.key.toLowerCase()] = true;
            this.keys[e.code] = true;
            if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', ' ', 'KeyW', 'KeyA', 'KeyS', 'KeyD'].includes(e.code) || ['arrowup','arrowdown','arrowleft','arrowright',' '].includes(e.key.toLowerCase())) {
                if (this.state === 'PLAYING') e.preventDefault();
            }
        });
        
        window.addEventListener('keyup', (e) => {
            this.keys[e.key.toLowerCase()] = false;
            this.keys[e.code] = false;
        });
        
        // Generate snowflakes
        for (let i = 0; i < 50; i++) {
            this.snowflakes.push({
                x: Math.random() * this.width,
                y: Math.random() * this.height,
                radius: Math.random() * 2 + 1,
                speed: Math.random() * 40 + 20
            });
        }
        
        this.draw();
    }

    startGame() {
        document.getElementById('start-screen').classList.add('hidden');
        document.getElementById('game-over').classList.add('hidden');
        document.getElementById('win-screen').classList.add('hidden');
        
        document.getElementById('start-screen').style.display = 'none';
        document.getElementById('game-over').style.display = 'none';
        document.getElementById('win-screen').style.display = 'none';
        
        this.score = 0;
        this.lives = 3;
        this.level = 1;
        this.resetLevel();
        
        this.state = 'PLAYING';
        this.lastTime = performance.now();
        requestAnimationFrame((time) => this.loop(time));
    }

    restartGame() {
        document.getElementById('game-over').classList.add('hidden');
        document.getElementById('win-screen').classList.add('hidden');
        
        document.getElementById('game-over').style.display = 'none';
        document.getElementById('win-screen').style.display = 'none';
        
        this.score = 0;
        this.lives = 3;
        this.level = 1;
        this.resetLevel();
        
        this.state = 'PLAYING';
        this.lastTime = performance.now();
        requestAnimationFrame((time) => this.loop(time));
    }

    nextLevel() {
        document.getElementById('win-screen').classList.add('hidden');
        document.getElementById('win-screen').style.display = 'none';
        
        this.level++;
        if (this.level > this.maxLevel) {
            this.level = 1;
        }
        this.resetLevel();
        
        this.state = 'PLAYING';
        this.lastTime = performance.now();
        requestAnimationFrame((time) => this.loop(time));
    }

    resetLevel() {
        this.santa.x = 80;
        this.santa.y = 80;
        this.santa.invincibleTimer = 1.0;
        
        this.grinch.x = 700;
        this.grinch.y = 500;
        this.grinch.speed = 100 + (this.level - 1) * 35;
        
        if (this.level === 1) {
            this.walls = [
                { x: 200, y: 100, w: 400, h: 24 },
                { x: 150, y: 250, w: 24, h: 200 },
                { x: 624, y: 250, w: 24, h: 200 },
                { x: 300, y: 450, w: 200, h: 24 },
                { x: 388, y: 200, w: 24, h: 100 }
            ];
            this.totalGifts = 8;
        } else if (this.level === 2) {
            this.walls = [
                { x: 150, y: 100, w: 24, h: 400 },
                { x: 626, y: 100, w: 24, h: 400 },
                { x: 300, y: 200, w: 200, h: 24 },
                { x: 300, y: 380, w: 200, h: 24 },
                { x: 488, y: 200, w: 24, h: 204 }
            ];
            this.totalGifts = 10;
        } else if (this.level === 3) {
            this.walls = [
                { x: 200, y: 150, w: 100, h: 24 },
                { x: 500, y: 150, w: 100, h: 24 },
                { x: 200, y: 426, w: 100, h: 24 },
                { x: 500, y: 426, w: 100, h: 24 },
                { x: 350, y: 250, w: 100, h: 100 },
                { x: 150, y: 288, w: 100, h: 24 },
                { x: 550, y: 288, w: 100, h: 24 }
            ];
            this.totalGifts = 12;
        } else if (this.level === 4) {
            // Level 4 loaded from levels/level4.js
            this.walls = [
                { x: 100, y: 100, w: 24, h: 400 },
                { x: 676, y: 100, w: 24, h: 400 },
                { x: 200, y: 200, w: 400, h: 24 },
                { x: 200, y: 380, w: 400, h: 24 },
                { x: 388, y: 100, w: 24, h: 100 },
                { x: 388, y: 404, w: 24, h: 100 }
            ];
            this.totalGifts = 14;
        }
        
        this.gifts = [];
        this.totalGifts = 6 + this.level * 2;
        
        let attempts = 0;
        while (this.gifts.length < this.totalGifts && attempts < 200) {
            attempts++;
            const gx = Math.floor(Math.random() * (this.width - 100)) + 50;
            const gy = Math.floor(Math.random() * (this.height - 100)) + 50;
            
            if (Math.hypot(gx - this.santa.x, gy - this.santa.y) < 80) continue;
            
            let hitWall = false;
            for (let w of this.walls) {
                if (gx + 16 > w.x && gx < w.x + w.w && gy + 16 > w.y && gy < w.y + w.h) {
                    hitWall = true;
                    break;
                }
            }
            if (hitWall) continue;
            
            let overlap = false;
            for (let g of this.gifts) {
                if (Math.hypot(gx - g.x, gy - g.y) < 30) {
                    overlap = true;
                    break;
                }
            }
            if (overlap) continue;
            
            this.gifts.push({ x: gx, y: gy, collected: false });
        }
    }

    loop(time) {
        if (this.state !== 'PLAYING') return;
        
        const dt = Math.min((time - this.lastTime) / 1000, 0.1);
        this.lastTime = time;
        
        this.update(dt);
        this.draw();
        
        requestAnimationFrame((t) => this.loop(t));
    }

    update(dt) {
        let dx = 0;
        let dy = 0;
        
        if (this.keys['arrowleft'] || this.keys['a'] || this.keys['KeyA']) dx = -1;
        if (this.keys['arrowright'] || this.keys['d'] || this.keys['KeyD']) dx = 1;
        if (this.keys['arrowup'] || this.keys['w'] || this.keys['KeyW']) dy = -1;
        if (this.keys['arrowdown'] || this.keys['s'] || this.keys['KeyS']) dy = 1;
        
        if (dx !== 0 && dy !== 0) {
            dx *= 0.7071;
            dy *= 0.7071;
        }
        
        const santaMoveX = dx * this.santa.speed * dt;
        this.santa.x += santaMoveX;
        if (this.santa.x < 10) this.santa.x = 10;
        if (this.santa.x > this.width - this.santa.size - 10) this.santa.x = this.width - this.santa.size - 10;
        
        for (let w of this.walls) {
            if (this.rectIntersect(this.santa.x, this.santa.y, this.santa.size, this.santa.size, w.x, w.y, w.w, w.h)) {
                if (dx > 0) this.santa.x = w.x - this.santa.size;
                else if (dx < 0) this.santa.x = w.x + w.w;
            }
        }
        
        const santaMoveY = dy * this.santa.speed * dt;
        this.santa.y += santaMoveY;
        if (this.santa.y < 10) this.santa.y = 10;
        if (this.santa.y > this.height - this.santa.size - 10) this.santa.y = this.height - this.santa.size - 10;
        
        for (let w of this.walls) {
            if (this.rectIntersect(this.santa.x, this.santa.y, this.santa.size, this.santa.size, w.x, w.y, w.w, w.h)) {
                if (dy > 0) this.santa.y = w.y - this.santa.size;
                else if (dy < 0) this.santa.y = w.y + w.h;
            }
        }
        
        const angle = Math.atan2(this.santa.y - this.grinch.y, this.santa.x - this.grinch.x);
        const gdx = Math.cos(angle) * this.grinch.speed * dt;
        const gdy = Math.sin(angle) * this.grinch.speed * dt;
        
        this.grinch.x += gdx;
        for (let w of this.walls) {
            if (this.rectIntersect(this.grinch.x, this.grinch.y, this.grinch.size, this.grinch.size, w.x, w.y, w.w, w.h)) {
                this.grinch.x -= gdx;
                break;
            }
        }
        
        this.grinch.y += gdy;
        for (let w of this.walls) {
            if (this.rectIntersect(this.grinch.x, this.grinch.y, this.grinch.size, this.grinch.size, w.x, w.y, w.w, w.h)) {
                this.grinch.y -= gdy;
                break;
            }
        }
        
        if (this.santa.invincibleTimer > 0) {
            this.santa.invincibleTimer -= dt;
        }
        
        if (this.santa.invincibleTimer <= 0) {
            if (this.rectIntersect(this.santa.x, this.santa.y, this.santa.size, this.santa.size, this.grinch.x, this.grinch.y, this.grinch.size, this.grinch.size)) {
                this.lives--;
                this.santa.invincibleTimer = 1.5;
                this.santa.x = 80;
                this.santa.y = 80;
                this.grinch.x = 700;
                this.grinch.y = 500;
                this.sfx.playHit();
                
                if (this.lives <= 0) {
                    this.gameOver();
                    return;
                }
            }
        }
        
        for (let gift of this.gifts) {
            if (!gift.collected) {
                if (Math.hypot((this.santa.x + this.santa.size/2) - (gift.x + 8), (this.santa.y + this.santa.size/2) - (gift.y + 8)) < 22) {
                    gift.collected = true;
                    this.score += 100;
                    this.sfx.playCollect();
                }
            }
        }
        
        const remainingGifts = this.gifts.filter(g => !g.collected).length;
        if (remainingGifts === 0) {
            this.score += 500 * this.level;
            if (this.level >= this.maxLevel) {
                this.winGame();
                return;
            } else {
                this.levelComplete();
                return;
            }
        }
        
        for (let sf of this.snowflakes) {
            sf.y += sf.speed * dt;
            if (sf.y > this.height) {
                sf.y = 0;
                sf.x = Math.random() * this.width;
            }
        }
        
        const scoreEl = document.getElementById('score');
        const livesEl = document.getElementById('lives');
        const levelEl = document.getElementById('level');
        if (scoreEl) scoreEl.innerText = `Score: ${this.score}`;
        if (livesEl) livesEl.innerText = `Lives: ${this.lives}`;
        if (levelEl) levelEl.innerText = `Level: ${this.level}/${this.maxLevel}`;
    }

    rectIntersect(x1, y1, w1, h1, x2, y2, w2, h2) {
        return x1 < x2 + w2 && x1 + w1 > x2 && y1 < y2 + h2 && y1 + h1 > y2;
    }

    draw() {
        if (!this.ctx) return;
        
        this.ctx.fillStyle = '#0a192f';
        this.ctx.fillRect(0, 0, this.width, this.height);
        
        this.ctx.fillStyle = '#132c4f';
        this.ctx.fillRect(20, 20, this.width - 40, this.height - 40);
        
        this.ctx.fillStyle = '#ffffff';
        for (let sf of this.snowflakes) {
            this.ctx.beginPath();
            this.ctx.arc(sf.x, sf.y, sf.radius, 0, Math.PI * 2);
            this.ctx.fill();
        }
        
        for (let w of this.walls) {
            this.ctx.fillStyle = '#4a69bd';
            this.ctx.fillRect(w.x, w.y, w.w, w.h);
            this.ctx.strokeStyle = '#82ccdd';
            this.ctx.lineWidth = 3;
            this.ctx.strokeRect(w.x, w.y, w.w, w.h);
            
            this.ctx.fillStyle = '#ffffff';
            this.ctx.fillRect(w.x, w.y, w.w, 6);
        }
        
        for (let gift of this.gifts) {
            if (!gift.collected) {
                this.ctx.fillStyle = '#e74c3c';
                this.ctx.fillRect(gift.x, gift.y, 18, 18);
                this.ctx.fillStyle = '#f1c40f';
                this.ctx.fillRect(gift.x, gift.y + 7, 18, 4);
                this.ctx.fillRect(gift.x + 7, gift.y, 4, 18);
            }
        }
        
        const sx = this.santa.x;
        const sy = this.santa.y;
        
        if (this.santa.invincibleTimer <= 0 || Math.floor(this.santa.invincibleTimer * 20) % 2 === 0) {
            this.ctx.fillStyle = '#c0392b';
            this.ctx.fillRect(sx + 4, sy, 16, 8);
            this.ctx.fillStyle = '#ffffff';
            this.ctx.fillRect(sx + 2, sy + 6, 20, 4);
            this.ctx.beginPath();
            this.ctx.arc(sx + 22, sy + 2, 3, 0, Math.PI * 2);
            this.ctx.fill();
            
            this.ctx.fillStyle = '#f5cd79';
            this.ctx.fillRect(sx + 6, sy + 10, 12, 6);
            this.ctx.fillStyle = '#ffffff';
            this.ctx.fillRect(sx + 4, sy + 14, 16, 6);
            
            this.ctx.fillStyle = '#e74c3c';
            this.ctx.fillRect(sx + 4, sy + 20, 16, 12);
            this.ctx.fillStyle = '#2f3542';
            this.ctx.fillRect(sx + 4, sy + 26, 16, 3);
            this.ctx.fillStyle = '#f1c40f';
            this.ctx.fillRect(sx + 10, sy + 25, 4, 5);
        }
        
        const gx = this.grinch.x;
        const gy = this.grinch.y;
        
        this.ctx.fillStyle = '#27ae60';
        this.ctx.fillRect(gx + 4, gy + 8, 16, 16);
        this.ctx.fillStyle = '#2ecc71';
        this.ctx.fillRect(gx + 5, gy + 8, 14, 10);
        this.ctx.fillStyle = '#e74c3c';
        this.ctx.fillRect(gx + 7, gy + 11, 3, 2);
        this.ctx.fillRect(gx + 14, gy + 11, 3, 2);
        this.ctx.fillStyle = '#e74c3c';
        this.ctx.fillRect(gx + 6, gy + 2, 12, 6);
        this.ctx.fillStyle = '#ffffff';
        this.ctx.fillRect(gx + 4, gy + 7, 16, 3);
    }

    gameOver() {
        this.state = 'GAMEOVER';
        this.sfx.stopBGM();
        const finalScoreEl = document.getElementById('final-score');
        const gameOverEl = document.getElementById('game-over');
        if (finalScoreEl) finalScoreEl.innerText = this.score;
        if (gameOverEl) {
            gameOverEl.classList.remove('hidden');
            gameOverEl.style.display = 'block';
        }
    }

    levelComplete() {
        this.state = 'WINLEVEL';
        this.sfx.playWin();
        const winScreen = document.getElementById('win-screen');
        const winTitle = document.getElementById('win-title');
        const winScore = document.getElementById('win-score');
        const nextBtn = document.getElementById('next-level-button');
        
        if (winTitle) winTitle.innerText = `Level ${this.level} Complete!`;
        if (winScore) winScore.innerText = this.score;
        if (nextBtn) {
            nextBtn.style.display = 'inline-block';
            nextBtn.innerText = 'Next Level ->';
        }
        if (winScreen) {
            winScreen.classList.remove('hidden');
            winScreen.style.display = 'block';
        }
    }

    winGame() {
        this.state = 'WINGAME';
        this.sfx.playWin();
        const winScreen = document.getElementById('win-screen');
        const winTitle = document.getElementById('win-title');
        const winScore = document.getElementById('win-score');
        const nextBtn = document.getElementById('next-level-button');
        
        if (winTitle) winTitle.innerText = 'Merry Christmas! You Win!';
        if (winScore) winScore.innerText = this.score;
        if (nextBtn) nextBtn.style.display = 'none';
        if (winScreen) {
            winScreen.classList.remove('hidden');
            winScreen.style.display = 'block';
        }
    }
}

// Initialize when page loads
window.addEventListener('load', () => {
    const game = new Game();
    game.init();
});
