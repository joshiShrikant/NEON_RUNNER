
import React, { useRef, useEffect } from 'react';
import { Entity, EntityType, GameState, Particle, VehicleType } from '../types';
import { 
  LANE_COUNT, 
  LANE_WIDTH, 
  CANVAS_WIDTH, 
  CANVAS_HEIGHT, 
  CAR_WIDTH, 
  CAR_HEIGHT, 
  COLORS,
  BASE_GAME_SPEED,
  MAX_GAME_SPEED
} from '../constants';

interface GameCanvasProps {
  gameState: GameState;
  onGameOver: (finalScore: number) => void;
  onScoreUpdate: (score: number, distance: number, speed: number) => void;
  onCoinCollected: () => void;
  playerColor: string;
  vehicleType: VehicleType;
  maxTraffic: number;
}

const GameCanvas: React.FC<GameCanvasProps> = ({ gameState, onGameOver, onScoreUpdate, onCoinCollected, playerColor, vehicleType, maxTraffic }) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const requestRef = useRef<number>();
  
  // Game State Refs
  const playerRef = useRef<Entity>({
    id: 'player',
    type: EntityType.PLAYER,
    vehicleType: vehicleType,
    x: 1.5,
    y: CANVAS_HEIGHT - 180,
    speed: 0,
    lane: 1,
    color: playerColor
  });
  
  // Update refs when props change
  useEffect(() => {
    playerRef.current.color = playerColor;
    playerRef.current.vehicleType = vehicleType;
  }, [playerColor, vehicleType]);

  const entitiesRef = useRef<Entity[]>([]);
  const particlesRef = useRef<Particle[]>([]);
  const scoreRef = useRef(0);
  const distanceRef = useRef(0);
  const speedRef = useRef(BASE_GAME_SPEED);
  const roadOffsetRef = useRef(0);
  const lastTimeRef = useRef(0);
  const frameCountRef = useRef(0);
  
  // Input Handling
  const keysPressed = useRef<{ [key: string]: boolean }>({});
  const targetLaneRef = useRef(1.5); 

  // --- Drawing Helpers ---

  const drawCar = (ctx: CanvasRenderingContext2D, entity: Entity) => {
    const x = entity.x * LANE_WIDTH + (LANE_WIDTH - CAR_WIDTH) / 2;
    const y = entity.y;
    let color = entity.color || '#fff';
    const isPlayer = entity.type === EntityType.PLAYER;
    const vType = entity.vehicleType || VehicleType.CAR;

    // Special Colors for specific types
    if (vType === VehicleType.TAXI && !isPlayer) color = '#facc15'; // Yellow
    if (vType === VehicleType.POLICE && !isPlayer) color = '#0f172a'; // Black/Dark
    if (vType === VehicleType.AMBULANCE && !isPlayer) color = '#ffffff'; // White

    // Shadow
    ctx.fillStyle = 'rgba(0,0,0,0.5)';
    ctx.beginPath();
    ctx.ellipse(x + CAR_WIDTH/2, y + CAR_HEIGHT - 5, CAR_WIDTH/2 + 2, 8, 0, 0, Math.PI * 2);
    ctx.fill();

    // Tires
    ctx.fillStyle = '#0f172a';
    const tireW = 10;
    const tireH = 16;
    
    if (vType === VehicleType.BUS || vType === VehicleType.AMBULANCE) {
        ctx.fillRect(x, y + 15, tireW, tireH);
        ctx.fillRect(x + CAR_WIDTH - tireW, y + 15, tireW, tireH);
        ctx.fillRect(x, y + CAR_HEIGHT - 22, tireW, tireH);
        ctx.fillRect(x + CAR_WIDTH - tireW, y + CAR_HEIGHT - 22, tireW, tireH);
    } else if (vType === VehicleType.JEEP || vType === VehicleType.TRUCK) {
        const offset = -4;
        ctx.fillRect(x + offset, y + 10, tireW + 2, tireH + 2);
        ctx.fillRect(x + CAR_WIDTH - tireW - offset - 2, y + 10, tireW + 2, tireH + 2);
        ctx.fillRect(x + offset, y + CAR_HEIGHT - 25, tireW + 2, tireH + 2);
        ctx.fillRect(x + CAR_WIDTH - tireW - offset - 2, y + CAR_HEIGHT - 25, tireW + 2, tireH + 2);
    } else {
        // Standard Car tires
        ctx.fillRect(x - 3, y + 15, tireW, tireH);
        ctx.fillRect(x + CAR_WIDTH - tireW + 3, y + 15, tireW, tireH);
        ctx.fillRect(x - 3, y + CAR_HEIGHT - 22, tireW, tireH);
        ctx.fillRect(x + CAR_WIDTH - tireW + 3, y + CAR_HEIGHT - 22, tireW, tireH);
    }

    // --- BODY DRAWING ---
    ctx.fillStyle = color;

    if (vType === VehicleType.JEEP) {
        // JEEP
        ctx.fillRect(x + 2, y + 5, CAR_WIDTH - 4, CAR_HEIGHT - 10);
        ctx.fillStyle = '#1e293b';
        ctx.fillRect(x + 5, y + 25, 4, 30);
        ctx.fillRect(x + CAR_WIDTH - 9, y + 25, 4, 30);
        ctx.fillRect(x + 5, y + 40, CAR_WIDTH - 10, 4);
        ctx.fillStyle = 'rgba(0,0,0,0.1)';
        ctx.fillRect(x + 8, y + 10, CAR_WIDTH - 16, 15);
        // Spare tire
        ctx.fillStyle = '#0f172a';
        ctx.beginPath();
        ctx.arc(x + CAR_WIDTH/2, y + CAR_HEIGHT - 5, 10, 0, Math.PI * 2);
        ctx.fill();

    } else if (vType === VehicleType.TRUCK) {
        // TRUCK
        ctx.fillRect(x, y, CAR_WIDTH, 35); 
        ctx.fillStyle = color; 
        ctx.fillRect(x + 2, y + 38, CAR_WIDTH - 4, CAR_HEIGHT - 40);
        ctx.fillStyle = '#0f172a';
        ctx.fillRect(x + 6, y + 42, CAR_WIDTH - 12, CAR_HEIGHT - 48);
        ctx.fillStyle = '#1e293b';
        ctx.fillRect(x + 4, y + 10, CAR_WIDTH - 8, 12);

    } else if (vType === VehicleType.BUS || vType === VehicleType.AMBULANCE) {
        // BUS / AMBULANCE
        ctx.beginPath();
        ctx.roundRect(x, y, CAR_WIDTH, CAR_HEIGHT, 4);
        ctx.fill();

        ctx.fillStyle = '#1e293b';
        ctx.fillRect(x + 2, y + 5, CAR_WIDTH - 4, 15);

        if (vType === VehicleType.BUS) {
            const winH = 8;
            const winW = 4;
            const startY = 25;
            ctx.fillStyle = '#1e293b';
            for(let i=0; i<4; i++) {
                ctx.fillRect(x + 2, startY + i * (winH + 4), winW, winH);
                ctx.fillRect(x + CAR_WIDTH - 2 - winW, startY + i * (winH + 4), winW, winH);
            }
        } else {
             // Ambulance Marking
             ctx.fillStyle = '#ef4444';
             ctx.fillRect(x + CAR_WIDTH/2 - 4, y + 35, 8, 20);
             ctx.fillRect(x + 10, y + 41, CAR_WIDTH - 20, 8);
        }

    } else {
        // CAR / SPORTS / TAXI / POLICE
        ctx.beginPath();
        
        if (vType === VehicleType.SPORTS) {
            // Sharper design
            ctx.moveTo(x + CAR_WIDTH / 2, y - 5); 
            ctx.lineTo(x + CAR_WIDTH, y + 15); 
            ctx.lineTo(x + CAR_WIDTH, y + CAR_HEIGHT - 5); 
            ctx.lineTo(x + CAR_WIDTH/2, y + CAR_HEIGHT); 
            ctx.lineTo(x, y + CAR_HEIGHT - 5); 
            ctx.lineTo(x, y + 15); 
        } else {
             // Standard Curves
            ctx.moveTo(x + CAR_WIDTH / 2, y); 
            ctx.quadraticCurveTo(x + CAR_WIDTH, y + 10, x + CAR_WIDTH, y + 30);
            ctx.lineTo(x + CAR_WIDTH, y + CAR_HEIGHT - 10);
            ctx.quadraticCurveTo(x + CAR_WIDTH, y + CAR_HEIGHT, x + CAR_WIDTH / 2, y + CAR_HEIGHT);
            ctx.quadraticCurveTo(x, y + CAR_HEIGHT, x, y + CAR_HEIGHT - 10);
            ctx.lineTo(x, y + 30);
            ctx.quadraticCurveTo(x, y + 10, x + CAR_WIDTH / 2, y);
        }
        ctx.fill();

        // Specific details
        if (vType === VehicleType.POLICE) {
             // White doors
             ctx.fillStyle = '#fff';
             ctx.fillRect(x + 4, y + 25, CAR_WIDTH - 8, 25);
        } else if (vType === VehicleType.TAXI) {
             // Checker or stripe
             ctx.fillStyle = '#000';
             for(let i=0; i<3; i++) {
                ctx.fillRect(x + 6 + (i*12), y + 25, 6, 4);
                ctx.fillRect(x + 12 + (i*12), y + 29, 6, 4);
             }
        }

        // Center Stripe (Sports)
        if (vType === VehicleType.SPORTS) {
            ctx.fillStyle = 'rgba(0,0,0,0.3)';
            ctx.fillRect(x + CAR_WIDTH/2 - 2, y, 4, CAR_HEIGHT);
        }

        // Cockpit
        ctx.fillStyle = '#1e293b';
        ctx.beginPath();
        ctx.moveTo(x + 10, y + 35);
        ctx.bezierCurveTo(x + 10, y + 25, x + CAR_WIDTH - 10, y + 25, x + CAR_WIDTH - 10, y + 35);
        ctx.lineTo(x + CAR_WIDTH - 12, y + 55);
        ctx.bezierCurveTo(x + CAR_WIDTH - 12, y + 60, x + 12, y + 60, x + 12, y + 55);
        ctx.fill();
        
        // Spoiler
        const spoilerY = y + CAR_HEIGHT - 8;
        ctx.fillStyle = (vType === VehicleType.POLICE || vType === VehicleType.TAXI) ? '#000' : (isPlayer ? '#0891b2' : '#be185d');
        if (vType === VehicleType.SPORTS) {
             // Wide Spoiler
             ctx.fillRect(x - 4, spoilerY, CAR_WIDTH + 8, 8);
        } else {
             ctx.fillRect(x + 2, spoilerY, CAR_WIDTH - 4, 6);
        }
    }

    // --- ROOF LIGHTS (Police / Ambulance / Taxi) ---
    const frame = frameCountRef.current;
    if (vType === VehicleType.POLICE) {
         // Flash Red/Blue
         ctx.fillStyle = (frame % 20 < 10) ? '#ef4444' : '#3b82f6';
         ctx.fillRect(x + 10, y + 15, CAR_WIDTH - 20, 6);
    } else if (vType === VehicleType.AMBULANCE) {
         // Flash Red
         ctx.fillStyle = (frame % 30 < 15) ? '#ef4444' : '#fff';
         ctx.fillRect(x + 10, y + 2, CAR_WIDTH - 20, 6);
    } else if (vType === VehicleType.TAXI) {
         ctx.fillStyle = '#fbbf24'; // Sign glow
         ctx.fillRect(x + 14, y + 15, CAR_WIDTH - 28, 6);
         ctx.fillStyle = '#000';
         ctx.font = '8px monospace';
         ctx.fillText("TAXI", x + CAR_WIDTH/2 - 9, y + 20);
    }

    // --- LIGHTS (Common) ---
    if (isPlayer) {
      ctx.shadowBlur = 10;
      ctx.shadowColor = '#fff';
      ctx.fillStyle = '#fff';
      if (vType === VehicleType.JEEP || vType === VehicleType.TRUCK || vType === VehicleType.BUS || vType === VehicleType.AMBULANCE) {
         ctx.fillRect(x + 4, y + 2, 8, 6);
         ctx.fillRect(x + CAR_WIDTH - 12, y + 2, 8, 6);
      } else {
         ctx.fillRect(x + 8, y + 5, 5, 8);
         ctx.fillRect(x + CAR_WIDTH - 13, y + 5, 5, 8);
      }
      ctx.shadowBlur = 0;
      
      // Rear
      if (vType === VehicleType.SPORTS) {
          ctx.shadowBlur = 15;
          ctx.shadowColor = '#8b5cf6';
          ctx.fillStyle = '#8b5cf6';
          ctx.fillRect(x + 4, y + CAR_HEIGHT - 3, CAR_WIDTH - 8, 3);
          ctx.shadowBlur = 0;
      } else {
          ctx.fillStyle = '#ef4444';
          ctx.fillRect(x + 4, y + CAR_HEIGHT - 3, 6, 3);
          ctx.fillRect(x + CAR_WIDTH - 10, y + CAR_HEIGHT - 3, 6, 3);
      }

    } else {
      ctx.fillStyle = '#ef4444';
      ctx.fillRect(x + 6, y + CAR_HEIGHT - 4, 8, 3);
      ctx.fillRect(x + CAR_WIDTH - 14, y + CAR_HEIGHT - 4, 8, 3);
    }
  };

  const drawStar = (ctx: CanvasRenderingContext2D, x: number, y: number, frame: number) => {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(frame * 0.05);
    const spikes = 5;
    const outerRadius = 15;
    const innerRadius = 7;
    ctx.beginPath();
    for (let i = 0; i < spikes * 2; i++) {
        const r = i % 2 === 0 ? outerRadius : innerRadius;
        const angle = (Math.PI / spikes) * i;
        ctx.lineTo(Math.cos(angle) * r, Math.sin(angle) * r);
    }
    ctx.closePath();
    ctx.shadowColor = '#fbbf24';
    ctx.shadowBlur = 15;
    ctx.fillStyle = '#fbbf24';
    ctx.fill();
    ctx.fillStyle = '#fffbeb';
    ctx.scale(0.5, 0.5);
    ctx.fill();
    ctx.restore();
  };

  const spawnEntity = () => {
    const activeEnemies = entitiesRef.current.filter(e => e.type === EntityType.ENEMY_CAR).length;
    
    // Coin Logic
    // INCREASED CHANCE TO 12% (0.12)
    if (Math.random() < 0.12) { 
        const lane = Math.floor(Math.random() * LANE_COUNT);
        const tooClose = entitiesRef.current.some(e => e.lane === lane && e.y < 0);
        if(!tooClose) {
            entitiesRef.current.push({
                id: Math.random().toString(36),
                type: EntityType.COIN,
                x: lane,
                y: -100,
                speed: 0,
                lane,
                color: COLORS.coin
            });
        }
        return;
    }

    if (activeEnemies >= maxTraffic) return;

    const lane = Math.floor(Math.random() * LANE_COUNT);
    const tooClose = entitiesRef.current.some(e => e.lane === lane && e.y < 100 && e.y > -300);
    if (tooClose) return;

    const speed = speedRef.current * (0.5 + Math.random() * 0.3); 
    const color = COLORS.enemy[Math.floor(Math.random() * COLORS.enemy.length)];
    
    // Varied Traffic
    const vTypes = [
        VehicleType.CAR, VehicleType.CAR, 
        VehicleType.TRUCK, VehicleType.JEEP, 
        VehicleType.BUS, VehicleType.SPORTS, 
        VehicleType.TAXI, VehicleType.POLICE, 
        VehicleType.AMBULANCE
    ];
    let vType = vTypes[Math.floor(Math.random() * 4)]; // Default mostly cars/trucks
    if (Math.random() > 0.7) {
        vType = vTypes[Math.floor(Math.random() * vTypes.length)];
    }

    entitiesRef.current.push({
      id: Math.random().toString(36),
      type: EntityType.ENEMY_CAR,
      vehicleType: vType,
      x: lane,
      y: -200, 
      speed,
      lane,
      color
    });
  };

  const createExplosion = (x: number, y: number, color: string) => {
    for(let i=0; i<30; i++) {
        const angle = Math.random() * Math.PI * 2;
        const speed = Math.random() * 10 + 5;
        particlesRef.current.push({
            id: Math.random().toString(),
            x,
            y,
            vx: Math.cos(angle) * speed,
            vy: Math.sin(angle) * speed,
            life: 1.0,
            color
        });
    }
  };

  const createSparkle = (x: number, y: number) => {
    for(let i=0; i<10; i++) {
        const angle = Math.random() * Math.PI * 2;
        const speed = Math.random() * 5 + 2;
        particlesRef.current.push({
            id: Math.random().toString(),
            x,
            y,
            vx: Math.cos(angle) * speed,
            vy: Math.sin(angle) * speed,
            life: 0.8,
            color: '#fbbf24'
        });
    }
  };

  // Explicit Draw Function used for loop and initial render
  const drawFrame = (ctx: CanvasRenderingContext2D) => {
    // Grass/Bg
    ctx.fillStyle = COLORS.grass;
    ctx.fillRect(0, 0, ctx.canvas.width, ctx.canvas.height);

    // Road
    ctx.fillStyle = COLORS.road;
    ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);

    // Grid lines
    ctx.strokeStyle = 'rgba(30, 41, 59, 0.5)';
    ctx.lineWidth = 1;
    const gridOffset = (roadOffsetRef.current * 2) % 50;
    for(let i=0; i<CANVAS_HEIGHT; i+=50) {
        ctx.beginPath();
        ctx.moveTo(0, i + gridOffset);
        ctx.lineTo(CANVAS_WIDTH, i + gridOffset);
        ctx.stroke();
    }

    // Lane Markers
    ctx.fillStyle = COLORS.roadMarking;
    for (let i = 1; i < LANE_COUNT; i++) {
        const lineX = i * LANE_WIDTH;
        for (let y = -100; y < CANVAS_HEIGHT; y += 100) {
            ctx.fillRect(lineX - 2, y + roadOffsetRef.current, 4, 40);
        }
    }
    
    // Neon borders
    ctx.shadowBlur = 15;
    ctx.shadowColor = '#0ea5e9';
    ctx.fillStyle = '#0ea5e9';
    ctx.fillRect(0, 0, 4, CANVAS_HEIGHT);
    ctx.fillRect(CANVAS_WIDTH - 4, 0, 4, CANVAS_HEIGHT);
    ctx.shadowBlur = 0;

    // Entities - Sort by Y so lower cars draw ON TOP of higher cars
    const renderList = [...entitiesRef.current];
    // No specific sort needed for 2D standard top-down except ensuring coins are visible or under cars?
    // Actually, usually cars should be on top of road markings (handled by draw order)
    
    renderList.forEach(e => {
        if (e.type === EntityType.ENEMY_CAR) {
            drawCar(ctx, e);
        } else if (e.type === EntityType.COIN) {
            const x = e.x * LANE_WIDTH + LANE_WIDTH/2;
            const y = e.y + CAR_HEIGHT/2;
            drawStar(ctx, x, y, frameCountRef.current);
        }
    });

    // Player
    if (gameState === GameState.PLAYING) {
        drawCar(ctx, playerRef.current);
    }

    // Particles
    particlesRef.current.forEach(p => {
        ctx.fillStyle = p.color;
        ctx.globalAlpha = Math.max(0, p.life);
        ctx.fillRect(p.x, p.y, 4, 4);
        ctx.globalAlpha = 1.0;
    });
  };

  const resetGame = () => {
    scoreRef.current = 0;
    distanceRef.current = 0;
    speedRef.current = BASE_GAME_SPEED;
    entitiesRef.current = [];
    particlesRef.current = [];
    playerRef.current.x = 1.5;
    playerRef.current.y = CANVAS_HEIGHT - 180;
    playerRef.current.vehicleType = vehicleType;
    playerRef.current.color = playerColor;
    targetLaneRef.current = 1.5;
    keysPressed.current = {};
    roadOffsetRef.current = 0;
    lastTimeRef.current = performance.now();

    const ctx = canvasRef.current?.getContext('2d');
    if (ctx) {
        ctx.clearRect(0,0, CANVAS_WIDTH, CANVAS_HEIGHT);
        drawFrame(ctx);
    }
  };

  // --- Main Loop ---
  const update = (time: number) => {
    if (gameState !== GameState.PLAYING) return;
    
    const deltaTime = Math.min((time - lastTimeRef.current) / 1000, 0.06);
    lastTimeRef.current = time;
    frameCountRef.current++;

    const ctx = canvasRef.current?.getContext('2d');
    if (!ctx || !canvasRef.current) return;

    // Road Scroll
    roadOffsetRef.current = (roadOffsetRef.current + speedRef.current * 5) % 100;

    // Player Movement
    const moveSpeed = 6.0 * deltaTime;
    if (keysPressed.current['ArrowLeft'] || keysPressed.current['a']) {
        targetLaneRef.current = Math.max(0, targetLaneRef.current - moveSpeed);
    }
    if (keysPressed.current['ArrowRight'] || keysPressed.current['d']) {
        targetLaneRef.current = Math.min(LANE_COUNT - 1, targetLaneRef.current + moveSpeed);
    }
    playerRef.current.x = playerRef.current.x + (targetLaneRef.current - playerRef.current.x) * 0.2;

    // Game Progression
    distanceRef.current += speedRef.current * deltaTime * 10;
    scoreRef.current = Math.floor(distanceRef.current);
    
    if (speedRef.current < MAX_GAME_SPEED) {
        speedRef.current += deltaTime * 0.05;
    }

    // Spawn Logic
    const activeEnemies = entitiesRef.current.filter(e => e.type === EntityType.ENEMY_CAR).length;
    
    // Recheck spawn chance logic
    // 1. Always check for coins first with high prob
    if (Math.random() < 0.12) { 
        spawnEntity();
    } else if (activeEnemies < maxTraffic) {
       // 2. If no coin, check for car
       const spawnChance = 0.02 * (speedRef.current / BASE_GAME_SPEED) + (maxTraffic - activeEnemies) * 0.01;
       if (Math.random() < spawnChance) {
           spawnEntity();
       }
    }

    // Update Entities
    for (let i = entitiesRef.current.length - 1; i >= 0; i--) {
        const entity = entitiesRef.current[i];
        
        if (entity.type === EntityType.COIN) {
             entity.y += speedRef.current * 5; 
        } else {
             const relSpeed = (speedRef.current - entity.speed);
             entity.y += relSpeed * 5; 
        }

        if (entity.y > CANVAS_HEIGHT + 200) {
            entitiesRef.current.splice(i, 1);
            continue;
        }

        // Collision Check
        const pX = playerRef.current.x * LANE_WIDTH + (LANE_WIDTH - CAR_WIDTH) / 2;
        const pY = playerRef.current.y;
        
        if (entity.type === EntityType.ENEMY_CAR) {
            const eX = entity.x * LANE_WIDTH + (LANE_WIDTH - CAR_WIDTH) / 2;
            const eY = entity.y;
            // Tighter collision box
            const hitX = 12; 
            const hitY = 12;

            if (
                pX + hitX < eX + CAR_WIDTH - hitX &&
                pX + CAR_WIDTH - hitX > eX + hitX &&
                pY + hitY < eY + CAR_HEIGHT - hitY &&
                pY + CAR_HEIGHT - hitY > eY + hitY
            ) {
                 createExplosion(pX + CAR_WIDTH/2, pY + CAR_HEIGHT/2, entity.color || '#fff');
                 onGameOver(scoreRef.current);
                 return; // Stop loop
            }
        } else if (entity.type === EntityType.COIN) {
            const eX = entity.x * LANE_WIDTH + LANE_WIDTH/2;
            const eY = entity.y + CAR_HEIGHT/2;
            const dist = Math.sqrt(Math.pow((pX + CAR_WIDTH/2) - eX, 2) + Math.pow((pY + CAR_HEIGHT/2) - eY, 2));
            
            if (dist < 40) {
                createSparkle(eX, eY);
                onCoinCollected();
                entitiesRef.current.splice(i, 1);
                continue;
            }
        }
    }

    // Particles
    for (let i = particlesRef.current.length - 1; i >= 0; i--) {
        const p = particlesRef.current[i];
        p.x += p.vx;
        p.y += p.vy;
        p.life -= deltaTime * 2;
        if (p.life <= 0) particlesRef.current.splice(i, 1);
    }

    // Render
    drawFrame(ctx);

    onScoreUpdate(scoreRef.current, distanceRef.current, speedRef.current);
    requestRef.current = requestAnimationFrame(() => update(performance.now()));
  };

  useEffect(() => {
    if (gameState === GameState.PLAYING) {
      resetGame();
      requestRef.current = requestAnimationFrame(() => update(performance.now()));
    } else {
        if (requestRef.current) cancelAnimationFrame(requestRef.current);
    }

    return () => {
        if (requestRef.current) cancelAnimationFrame(requestRef.current);
    };
  }, [gameState]);

  // Key listeners
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => { keysPressed.current[e.key] = true; };
    const handleKeyUp = (e: KeyboardEvent) => { keysPressed.current[e.key] = false; };
    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('keyup', handleKeyUp);
    return () => {
        window.removeEventListener('keydown', handleKeyDown);
        window.removeEventListener('keyup', handleKeyUp);
    };
  }, []);
  
  return (
    <canvas
      ref={canvasRef}
      width={CANVAS_WIDTH}
      height={CANVAS_HEIGHT}
      className="w-full h-full object-contain bg-slate-900"
      style={{ imageRendering: 'pixelated' }}
    />
  );
};

export default GameCanvas;
