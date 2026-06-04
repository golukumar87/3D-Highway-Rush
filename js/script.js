class HighwayDrive {
    constructor() {
        this.canvas = document.getElementById('gameCanvas');
        this.ctx = this.canvas.getContext('2d');

        this.ui = {
            start: document.getElementById('startScreen'),
            pause: document.getElementById('pauseScreen'),
            over: document.getElementById('gameOverScreen'),
            score: document.getElementById('score'),
            coins: document.getElementById('coins'),
            fuel: document.getElementById('fuel'),
            level: document.getElementById('level'),
            highScore: document.getElementById('highScore'),
            lastScore: document.getElementById('lastScore'),
            finalScore: document.getElementById('finalScore'),
            finalCoins: document.getElementById('finalCoins'),
            distance: document.getElementById('distance'),
            time: document.getElementById('timeSurvived'),
            progress: document.getElementById('loadingProgress'),
            loadingText: document.getElementById('loadingText'),
            play: document.getElementById('playBtn'),
            restart: document.getElementById('restartBtn'),
            menu: document.getElementById('menuBtn'),
            pauseBtn: document.getElementById('pauseBtn'),
            resume: document.getElementById('resumeBtn'),
            pauseMenu: document.getElementById('pauseMenuBtn'),
            left: document.getElementById('leftBtn'),
            right: document.getElementById('rightBtn'),
            nitro: document.getElementById('nitroBtn')
        };

        this.width = 800;
        this.height = 940;
        this.road = { left: 92, right: 708, lanes: 4 };
        this.assetList = [
            ['playerBlue', 'playerCarImg'],
            ['playerRed', 'opponentCar1'],
            ['playerGreen', 'opponentCar3'],
            ['carRed', 'opponentCar1'],
            ['truck', 'opponentCar2'],
            ['carGreen', 'opponentCar3'],
            ['tree', 'tree1'],
            ['coin', 'coinImg'],
            ['fuel', 'fuelImg']
        ];
        this.images = {};
        this.keys = {};
        this.touch = { left: false, right: false, nitro: false };
        this.mouseX = this.width / 2;
        this.difficulty = 'easy';
        this.selectedCar = 'playerBlue';
        this.roadMode = 'clear';
        this.running = false;
        this.paused = false;
        this.animationFrame = null;
        this.lastTick = 0;

        this.highScore = Number(localStorage.getItem('highwayDriveHighScore')) || 0;
        this.lastScore = Number(localStorage.getItem('highwayDriveLastScore')) || 0;
        this.ui.highScore.textContent = this.highScore;
        this.ui.lastScore.textContent = this.lastScore;
        this.ui.play.disabled = true;

        this.setupCanvas();
        this.bindEvents();
        this.loadImages();
        this.drawMenuScene();
    }

    setupCanvas() {
        this.canvas.width = this.width;
        this.canvas.height = this.height;
    }

    bindEvents() {
        this.ui.play.addEventListener('click', () => this.startGame());
        this.ui.restart.addEventListener('click', () => this.startGame());
        this.ui.menu.addEventListener('click', () => this.showMenu());
        this.ui.pauseMenu.addEventListener('click', () => this.showMenu());
        this.ui.pauseBtn.addEventListener('click', () => this.togglePause());
        this.ui.resume.addEventListener('click', () => this.togglePause(false));

        document.querySelectorAll('.diff-btn').forEach((button) => {
            button.addEventListener('click', () => {
                document.querySelectorAll('.diff-btn').forEach((item) => item.classList.remove('active'));
                button.classList.add('active');
                this.difficulty = button.dataset.diff;
            });
        });

        document.querySelectorAll('.car-btn').forEach((button) => {
            button.addEventListener('click', () => {
                document.querySelectorAll('.car-btn').forEach((item) => item.classList.remove('active'));
                button.classList.add('active');
                this.selectedCar = button.dataset.car;
                this.drawMenuScene();
            });
        });

        document.querySelectorAll('.mode-btn').forEach((button) => {
            button.addEventListener('click', () => {
                document.querySelectorAll('.mode-btn').forEach((item) => item.classList.remove('active'));
                button.classList.add('active');
                this.roadMode = button.dataset.mode;
                this.drawMenuScene();
            });
        });

        window.addEventListener('keydown', (event) => {
            const key = event.key.toLowerCase();
            if (['arrowleft', 'arrowright', 'a', 'd', ' ', 'p'].includes(key)) {
                event.preventDefault();
            }
            if (key === 'p') {
                this.togglePause();
                return;
            }
            this.keys[key] = true;
        });

        window.addEventListener('keyup', (event) => {
            this.keys[event.key.toLowerCase()] = false;
        });

        this.canvas.addEventListener('mousemove', (event) => {
            this.mouseX = this.getCanvasX(event.clientX);
        });

        this.canvas.addEventListener('touchmove', (event) => {
            event.preventDefault();
            this.mouseX = this.getCanvasX(event.touches[0].clientX);
        }, { passive: false });

        this.canvas.addEventListener('mousedown', (event) => {
            this.mouseX = this.getCanvasX(event.clientX);
            if (this.running && !this.paused) {
                this.player.x = this.mouseX - this.player.width / 2;
            }
        });

        this.bindHoldButton(this.ui.left, 'left');
        this.bindHoldButton(this.ui.right, 'right');
        this.bindHoldButton(this.ui.nitro, 'nitro');
    }

    bindHoldButton(button, key) {
        const setState = (value) => {
            this.touch[key] = value;
        };
        button.addEventListener('pointerdown', () => setState(true));
        button.addEventListener('pointerup', () => setState(false));
        button.addEventListener('pointerleave', () => setState(false));
        button.addEventListener('pointercancel', () => setState(false));
    }

    getCanvasX(clientX) {
        const rect = this.canvas.getBoundingClientRect();
        return ((clientX - rect.left) / rect.width) * this.width;
    }

    loadImages() {
        let loaded = 0;
        const finishOne = () => {
            loaded += 1;
            const percent = Math.round((loaded / this.assetList.length) * 100);
            this.ui.progress.style.width = `${percent}%`;
            if (loaded === this.assetList.length) {
                this.ui.loadingText.textContent = 'Ready to drive';
                this.ui.play.disabled = false;
            }
        };

        this.assetList.forEach(([name, id]) => {
            const image = document.getElementById(id);
            if (!image) {
                this.images[name] = this.createFallback(name);
                finishOne();
                return;
            }

            if (image.complete && image.naturalWidth !== 0) {
                this.images[name] = image;
                finishOne();
                return;
            }

            image.addEventListener('load', () => {
                this.images[name] = image;
                finishOne();
            }, { once: true });

            image.addEventListener('error', () => {
                this.images[name] = this.createFallback(name);
                finishOne();
            }, { once: true });
        });
    }

    createFallback(name) {
        const canvas = document.createElement('canvas');
        canvas.width = 120;
        canvas.height = 160;
        const ctx = canvas.getContext('2d');
        ctx.fillStyle = name === 'coin' ? '#fbbf24' : '#2563eb';
        ctx.fillRect(20, 20, 80, 120);
        return canvas;
    }

    difficultySettings() {
        const settings = {
            easy: { speed: 260, traffic: 1.2, fuel: 2.2 },
            medium: { speed: 310, traffic: 1.55, fuel: 2.8 },
            hard: { speed: 360, traffic: 1.9, fuel: 3.5 }
        };
        return settings[this.difficulty] || settings.easy;
    }

    startGame() {
        cancelAnimationFrame(this.animationFrame);
        const settings = this.difficultySettings();
        this.running = true;
        this.paused = false;
        this.lastTick = performance.now();
        this.score = 0;
        this.coins = 0;
        this.distance = 0;
        this.time = 0;
        this.speed = settings.speed;
        this.level = 1;
        this.fuel = 100;
        this.nitro = 100;
        this.combo = 0;
        this.hitCooldown = 0;
        this.spawnTimer = 0;
        this.coinTimer = 0;
        this.powerTimer = 1.8;
        this.treeOffset = 0;
        this.lineOffset = 0;
        this.rainOffset = 0;
        this.traffic = [];
        this.pickups = [];
        this.particles = [];

        this.player = {
            x: this.width / 2 - 44,
            y: this.height - 166,
            width: 88,
            height: 144,
            speed: 440
        };

        for (let i = 0; i < 6; i += 1) {
            this.spawnTraffic(-i * 190 - 120);
        }
        for (let i = 0; i < 7; i += 1) {
            this.spawnPickup('coin', -i * 145 - 80);
        }

        this.ui.start.style.display = 'none';
        this.ui.over.hidden = true;
        this.ui.pause.hidden = true;
        this.updateHud();
        this.loop(this.lastTick);
    }

    showMenu() {
        this.running = false;
        this.paused = false;
        cancelAnimationFrame(this.animationFrame);
        this.ui.start.style.display = 'flex';
        this.ui.over.hidden = true;
        this.ui.pause.hidden = true;
        this.ui.highScore.textContent = this.highScore;
        this.ui.lastScore.textContent = this.lastScore;
        this.drawMenuScene();
    }

    togglePause(force) {
        if (!this.running) return;
        this.paused = typeof force === 'boolean' ? force : !this.paused;
        this.ui.pause.hidden = !this.paused;
        this.ui.pauseBtn.textContent = this.paused ? '>' : 'II';
        if (!this.paused) {
            this.lastTick = performance.now();
            this.loop(this.lastTick);
        }
    }

    loop(timestamp) {
        if (!this.running || this.paused) return;
        const delta = Math.min((timestamp - this.lastTick) / 1000, 0.033);
        this.lastTick = timestamp;
        this.update(delta);
        this.draw();
        this.animationFrame = requestAnimationFrame((time) => this.loop(time));
    }

    update(delta) {
        const settings = this.difficultySettings();
        const nitroActive = (this.keys[' '] || this.touch.nitro) && this.nitro > 0;
        const speedBoost = nitroActive ? 125 : 0;
        this.level = 1 + Math.floor(this.distance / 650);
        this.speed += delta * 5;
        this.fuel -= delta * settings.fuel * (nitroActive ? 1.7 : 1);
        this.nitro = Math.max(0, this.nitro + delta * (nitroActive ? -32 : 9));
        this.distance += (this.speed + speedBoost) * delta / 3.6;
        this.time += delta;
        this.score += Math.floor(delta * (this.speed + speedBoost) * 0.38);
        this.hitCooldown = Math.max(0, this.hitCooldown - delta);

        this.handleInput(delta, nitroActive);
        this.updateRoad(delta, speedBoost);
        this.updateTraffic(delta, settings, speedBoost);
        this.updatePickups(delta, speedBoost);
        this.updateParticles(delta);
        this.updateWeather(delta, speedBoost);
        this.updateHud();

        if (this.fuel <= 0) {
            this.endGame();
        }
    }

    handleInput(delta, nitroActive) {
        let direction = 0;
        if (this.keys.arrowleft || this.keys.a || this.touch.left) direction -= 1;
        if (this.keys.arrowright || this.keys.d || this.touch.right) direction += 1;

        this.player.x += direction * this.player.speed * delta * (nitroActive ? 1.15 : 1);

        if (direction === 0 && this.running) {
            const targetX = this.mouseX - this.player.width / 2;
            this.player.x += (targetX - this.player.x) * 0.06;
        }

        this.player.x = Math.max(this.road.left + 12, Math.min(this.road.right - this.player.width - 12, this.player.x));
    }

    updateRoad(delta, speedBoost) {
        const travel = (this.speed + speedBoost) * delta;
        this.lineOffset = (this.lineOffset + travel * 0.9) % 90;
        this.treeOffset = (this.treeOffset + travel * 0.62) % 170;
    }

    updateTraffic(delta, settings, speedBoost) {
        const travel = (this.speed + speedBoost) * delta;
        this.spawnTimer -= delta;
        this.traffic.forEach((car) => {
            car.y += travel * car.speedFactor;
            if (this.overlaps(this.player, car) && this.hitCooldown <= 0) {
                this.handleCrash(car);
            }
            if (!car.nearMissed && car.y > this.player.y + this.player.height * 0.55) {
                const carCenter = car.x + car.width / 2;
                const playerCenter = this.player.x + this.player.width / 2;
                const closeEnough = Math.abs(carCenter - playerCenter) < 95;
                if (closeEnough && !this.overlaps(this.player, car)) {
                    car.nearMissed = true;
                    this.combo += 1;
                    this.score += 100 * this.combo;
                    this.spawnParticles(carCenter, car.y + car.height / 2, '#fbbf24', 10);
                }
            }
        });

        this.traffic = this.traffic.filter((car) => {
            if (car.y > this.height + 180) {
                this.score += 75;
                return false;
            }
            return true;
        });

        if (this.spawnTimer <= 0 || this.traffic.length < 5) {
            this.spawnTraffic(-180);
            this.spawnTimer = Math.max(0.36, (1.35 / settings.traffic) - this.level * 0.035);
        }
    }

    updatePickups(delta, speedBoost) {
        const travel = (this.speed + speedBoost) * delta;
        this.coinTimer -= delta;
        this.powerTimer -= delta;
        this.pickups.forEach((pickup) => {
            pickup.y += travel * pickup.speedFactor;
            pickup.spin += delta * 5;
            if (this.overlaps(this.player, pickup)) {
                this.collectPickup(pickup);
            }
        });

        this.pickups = this.pickups.filter((pickup) => !pickup.collected && pickup.y < this.height + 120);

        if (this.coinTimer <= 0) {
            this.spawnPickup('coin', -70);
            this.coinTimer = 0.48 + Math.random() * 0.35;
        }

        if (this.powerTimer <= 0) {
            this.spawnPickup('fuel', -90);
            this.powerTimer = 2.4 + Math.random() * 1.6;
        }
    }

    updateParticles(delta) {
        this.particles.forEach((particle) => {
            particle.x += particle.vx * delta;
            particle.y += particle.vy * delta;
            particle.life -= delta;
            particle.radius += delta * 10;
        });
        this.particles = this.particles.filter((particle) => particle.life > 0);
    }

    updateWeather(delta, speedBoost) {
        if (this.roadMode === 'rain') {
            this.rainOffset = (this.rainOffset + (this.speed + speedBoost) * delta * 1.8) % 80;
        }
    }

    spawnTraffic(y) {
        const lane = Math.floor(Math.random() * this.road.lanes);
        const laneWidth = (this.road.right - this.road.left) / this.road.lanes;
        const typePool = [
            { image: 'carRed', width: 82, height: 134, speedFactor: 0.82 },
            { image: 'carGreen', width: 82, height: 128, speedFactor: 0.95 },
            { image: 'truck', width: 92, height: 152, speedFactor: 0.72 }
        ];
        const type = typePool[Math.floor(Math.random() * typePool.length)];
        const x = this.road.left + lane * laneWidth + laneWidth / 2 - type.width / 2;
        const nearSameLane = this.traffic.some((car) => Math.abs(car.y - y) < 170 && Math.abs(car.x - x) < 80);
        if (nearSameLane) return;
        this.traffic.push({ ...type, x, y });
    }

    spawnPickup(type, y) {
        const laneWidth = (this.road.right - this.road.left) / this.road.lanes;
        const lanes = Array.from({ length: this.road.lanes }, (_, lane) => lane)
            .sort(() => Math.random() - 0.5);
        const lane = lanes.find((candidate) => {
            const laneCenter = this.road.left + candidate * laneWidth + laneWidth / 2;
            return !this.traffic.some((car) => {
                const carCenter = car.x + car.width / 2;
                return Math.abs(car.y - y) < 190 && Math.abs(carCenter - laneCenter) < laneWidth * 0.45;
            });
        }) ?? lanes[0];
        const size = type === 'coin' ? 42 : 46;
        const x = this.road.left + lane * laneWidth + laneWidth / 2 - size / 2;
        this.pickups.push({
            type,
            x,
            y: Math.min(y, -size - 20),
            width: size,
            height: size,
            speedFactor: 0.9,
            spin: Math.random() * Math.PI * 2,
            collected: false
        });
    }

    collectPickup(pickup) {
        pickup.collected = true;
        if (pickup.type === 'coin') {
            this.coins += 1;
            this.score += 125;
            this.spawnParticles(pickup.x + pickup.width / 2, pickup.y + pickup.height / 2, '#fbbf24', 14);
        } else {
            this.fuel = Math.min(100, this.fuel + 28);
            this.score += 60;
            this.spawnParticles(pickup.x + pickup.width / 2, pickup.y + pickup.height / 2, '#ef4444', 14);
        }
    }

    handleCrash(car) {
        this.hitCooldown = 1.1;
        this.combo = 0;
        this.spawnParticles(this.player.x + this.player.width / 2, this.player.y + 40, '#ef4444', 34);
        car.y = this.height + 200;
        this.endGame();
    }

    spawnParticles(x, y, color, count) {
        for (let i = 0; i < count; i += 1) {
            const angle = Math.random() * Math.PI * 2;
            const speed = 70 + Math.random() * 190;
            this.particles.push({
                x,
                y,
                vx: Math.cos(angle) * speed,
                vy: Math.sin(angle) * speed,
                radius: 2 + Math.random() * 4,
                color,
                life: 0.35 + Math.random() * 0.45
            });
        }
    }

    overlaps(a, b) {
        const inset = 16;
        return a.x + inset < b.x + b.width - inset &&
            a.x + a.width - inset > b.x + inset &&
            a.y + inset < b.y + b.height - inset &&
            a.y + a.height - inset > b.y + inset;
    }

    updateHud() {
        this.ui.score.textContent = Math.floor(this.score);
        this.ui.coins.textContent = this.coins;
        this.ui.fuel.textContent = Math.max(0, Math.ceil(this.fuel));
        this.ui.level.textContent = this.level;
    }

    drawMenuScene() {
        this.drawBackground();
        this.drawRoad();
        this.drawTrees();
        if (this.images[this.selectedCar]) {
            this.ctx.drawImage(this.images[this.selectedCar], this.width / 2 - 55, this.height - 205, 110, 178);
        }
    }

    draw() {
        this.drawBackground();
        this.drawRoad();
        this.drawTrees();
        this.drawPickups();
        this.drawTraffic();
        this.drawPlayer();
        this.drawParticles();
        this.drawWeather();
        this.drawStatusOverlay();
    }

    drawBackground() {
        const sky = this.ctx.createLinearGradient(0, 0, 0, this.height);
        if (this.roadMode === 'night') {
            sky.addColorStop(0, '#050816');
            sky.addColorStop(0.55, '#0f172a');
            sky.addColorStop(1, '#020617');
        } else if (this.roadMode === 'rain') {
            sky.addColorStop(0, '#243244');
            sky.addColorStop(0.55, '#162231');
            sky.addColorStop(1, '#0b1220');
        } else {
            sky.addColorStop(0, '#182235');
            sky.addColorStop(0.55, '#102033');
            sky.addColorStop(1, '#0b1220');
        }
        this.ctx.fillStyle = sky;
        this.ctx.fillRect(0, 0, this.width, this.height);
    }

    drawRoad() {
        const roadGradient = this.ctx.createLinearGradient(this.road.left, 0, this.road.right, 0);
        roadGradient.addColorStop(0, '#202938');
        roadGradient.addColorStop(0.5, '#354154');
        roadGradient.addColorStop(1, '#202938');
        this.ctx.fillStyle = roadGradient;
        this.ctx.fillRect(this.road.left, 0, this.road.right - this.road.left, this.height);

        this.ctx.fillStyle = '#f8fafc';
        this.ctx.fillRect(this.road.left + 8, 0, 5, this.height);
        this.ctx.fillRect(this.road.right - 13, 0, 5, this.height);

        const laneWidth = (this.road.right - this.road.left) / this.road.lanes;
        this.ctx.fillStyle = 'rgba(248, 250, 252, .8)';
        for (let lane = 1; lane < this.road.lanes; lane += 1) {
            const x = this.road.left + lane * laneWidth;
            for (let y = -90 + this.lineOffset; y < this.height; y += 90) {
                this.ctx.fillRect(x - 3, y, 6, 44);
            }
        }
    }

    drawTrees() {
        for (let y = -170 + this.treeOffset; y < this.height + 170; y += 170) {
            if (this.images.tree) {
                this.ctx.drawImage(this.images.tree, 16, y, 62, 98);
                this.ctx.drawImage(this.images.tree, this.width - 78, y + 76, 62, 98);
            }
        }
    }

    drawTraffic() {
        this.traffic.forEach((car) => {
            this.ctx.drawImage(this.images[car.image], car.x, car.y, car.width, car.height);
        });
    }

    drawPickups() {
        this.pickups.forEach((pickup) => {
            const image = this.images[pickup.type];
            const bob = Math.sin(pickup.spin) * 5;
            this.ctx.save();
            this.ctx.translate(pickup.x + pickup.width / 2, pickup.y + pickup.height / 2 + bob);
            if (pickup.type === 'coin') this.ctx.rotate(pickup.spin * 0.5);
            this.ctx.drawImage(image, -pickup.width / 2, -pickup.height / 2, pickup.width, pickup.height);
            this.ctx.restore();
        });
    }

    drawPlayer() {
        this.ctx.save();
        if (this.hitCooldown > 0) {
            this.ctx.globalAlpha = 0.58 + Math.sin(this.time * 30) * 0.28;
        }
        this.ctx.drawImage(this.images[this.selectedCar], this.player.x, this.player.y, this.player.width, this.player.height);
        this.ctx.restore();

    }

    drawParticles() {
        this.particles.forEach((particle) => {
            this.ctx.globalAlpha = Math.max(0, particle.life / 0.8);
            this.ctx.fillStyle = particle.color;
            this.ctx.beginPath();
            this.ctx.arc(particle.x, particle.y, particle.radius, 0, Math.PI * 2);
            this.ctx.fill();
            this.ctx.globalAlpha = 1;
        });
    }

    drawWeather() {
        if (this.roadMode === 'night') {
            this.ctx.fillStyle = 'rgba(2, 6, 23, .34)';
            this.ctx.fillRect(0, 0, this.width, this.height);
            this.ctx.fillStyle = 'rgba(250, 204, 21, .22)';
            this.ctx.beginPath();
            this.ctx.ellipse(this.player.x + this.player.width / 2, this.player.y - 26, 120, 32, 0, 0, Math.PI * 2);
            this.ctx.fill();
            return;
        }

        if (this.roadMode !== 'rain') return;
        this.ctx.strokeStyle = 'rgba(186, 230, 253, .42)';
        this.ctx.lineWidth = 2;
        for (let x = -80; x < this.width + 80; x += 34) {
            for (let y = -80 + this.rainOffset; y < this.height + 80; y += 80) {
                this.ctx.beginPath();
                this.ctx.moveTo(x, y);
                this.ctx.lineTo(x + 18, y + 42);
                this.ctx.stroke();
            }
        }
    }

    drawStatusOverlay() {
        const barWidth = 156;
        this.drawMeter(18, 20, barWidth, this.nitro / 100, '#fbbf24', 'NITRO');
        this.ctx.fillStyle = 'rgba(248, 250, 252, .86)';
        this.ctx.font = '700 16px Arial';
        this.ctx.textAlign = 'right';
        this.ctx.fillText(`${Math.floor(this.distance)} m`, this.width - 20, 34);
        this.ctx.fillText(`${Math.floor(this.time)} s`, this.width - 20, 60);
        if (this.combo > 0) {
            this.ctx.textAlign = 'center';
            this.ctx.fillStyle = '#fbbf24';
            this.ctx.font = '900 22px Orbitron, Arial';
            this.ctx.fillText(`NEAR MISS x${this.combo}`, this.width / 2, 46);
        }
    }

    drawMeter(x, y, width, value, color, label) {
        this.ctx.fillStyle = 'rgba(15, 23, 42, .72)';
        this.ctx.fillRect(x, y, width, 16);
        this.ctx.fillStyle = color;
        this.ctx.fillRect(x, y, width * Math.max(0, Math.min(1, value)), 16);
        this.ctx.strokeStyle = 'rgba(255, 255, 255, .24)';
        this.ctx.strokeRect(x, y, width, 16);
        this.ctx.fillStyle = '#f8fafc';
        this.ctx.font = '700 10px Arial';
        this.ctx.textAlign = 'left';
        this.ctx.fillText(label, x + 6, y + 12);
    }

    endGame() {
        this.running = false;
        cancelAnimationFrame(this.animationFrame);
        this.highScore = Math.max(this.highScore, Math.floor(this.score));
        this.lastScore = Math.floor(this.score);
        localStorage.setItem('highwayDriveHighScore', this.highScore);
        localStorage.setItem('highwayDriveLastScore', this.lastScore);

        this.ui.finalScore.textContent = this.lastScore;
        this.ui.finalCoins.textContent = this.coins;
        this.ui.distance.textContent = Math.floor(this.distance);
        this.ui.time.textContent = Math.floor(this.time);
        this.ui.highScore.textContent = this.highScore;
        this.ui.lastScore.textContent = this.lastScore;
        this.ui.over.hidden = false;
    }
}

window.addEventListener('load', () => {
    new HighwayDrive();
});
