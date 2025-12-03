// === ACTUALIZACIÓN (CORREGIDA) ===
function update() {
    if (!gameRunning) return;

    const speed = 2;
    let dx = 0, dy = 0;

    // Determinar dirección actual
    switch (pacman.dir) {
        case 'Left':  dx = -speed; break;
        case 'Right': dx =  speed; break;
        case 'Up':    dy = -speed; break;
        case 'Down':  dy =  speed; break;
    }

    // Posición actual en grid
    const gridX = Math.floor((pacman.x + TILE_SIZE/2) / TILE_SIZE);
    const gridY = Math.floor((pacman.y + TILE_SIZE/2) / TILE_SIZE);

    // ¿Estamos suficientemente alineados en el tile para poder girar?
    const alignedX = Math.abs(pacman.x + TILE_SIZE/2 - gridX * TILE_SIZE) < speed + 1;
    const alignedY = Math.abs(pacman.y + TILE_SIZE/2 - gridY * TILE_SIZE) < speed + 1;

    // Intentar cambiar a la dirección deseada si estamos alineados
    if (pacman.nextDir !== pacman.dir) {
        let testDx = 0, testDy = 0;
        switch (pacman.nextDir) {
            case 'Left':  testDx = -1; break;
            case 'Right': testDx =  1; break;
            case 'Up':    testDy = -1; break;
            case 'Down':  testDy =  1; break;
        }

        const nextGridX = gridX + testDx;
        const nextGridY = gridY + testDy;

        // Solo cambiar si el tile destino es transitable
        if (nextGridX >= 0 && nextGridX < WIDTH && nextGridY >= 0 && nextGridY < HEIGHT &&
            maze[nextGridY][nextGridX] !== 1) {
            
            // Si estamos alineados horizontal o verticalmente según la dirección
            if ((testDx !== 0 && alignedX) || (testDy !== 0 && alignedY)) {
                pacman.dir = pacman.nextDir;
                dx = testDx * speed;
                dy = testDy * speed;
            }
        }
    }

    // Mover en la dirección actual si es posible
    const nextX = pacman.x + dx;
    const nextY = pacman.y + dy;

    // Comprobar si podemos movernos (usamos 4 puntos alrededor del centro)
    const offset = TILE_SIZE / 2 - 3;
    const points = [
        {x: nextX,         y: nextY},           // centro
        {x: nextX + offset, y: nextY + offset}, // esquinas
        {x: nextX + offset, y: nextY - offset},
        {x: nextX - offset, y: nextY + offset},
        {x: nextX - offset, y: nextY - offset}
    ];

    let canMoveForward = true;
    for (const p of points) {
        const gx = Math.floor(p.x / TILE_SIZE);
        const gy = Math.floor(p.y / TILE_SIZE);
        if (gx < 0 || gx >= WIDTH || gy < 0 || gy >= HEIGHT || maze[gy][gx] === 1) {
            canMoveForward = false;
            break;
        }
    }

    if (canMoveForward) {
        pacman.x = nextX;
        pacman.y = nextY;
    } else {
        // Si no podemos avanzar, al menos alineamos al centro del tile
        pacman.x = gridX * TILE_SIZE + TILE_SIZE / 2 - (pacman.x > gridX * TILE_SIZE + TILE_SIZE / 2 ? 1 : -1);
        pacman.y = gridY * TILE_SIZE + TILE_SIZE / 2 - (pacman.y > gridY * TILE_SIZE + TILE_SIZE / 2 ? 1 : -1);
    }

    // Túnel lateral
    if (pacman.x < -TILE_SIZE) pacman.x = canvas.width + TILE_SIZE;
    if (pacman.x > canvas.width + TILE_SIZE) pacman.x = -TILE_SIZE;

    // === FANTASMAS (sin cambios importantes, solo túnel) ===
    ghosts.forEach(g => {
        const speed = frightenedTime > 0 ? 1 : 1.5;
        let dx = 0, dy = 0;
        switch (g.dir) {
            case 'Up':    dy = -speed; break;
            case 'Down':  dy =  speed; break;
            case 'Left':  dx = -speed; break;
            case 'Right': dx =  speed; break;
        }

        if (!canMove(g.x + dx, g.y + dy)) {
            const dirs = ['Up','Down','Left','Right'].filter(d => {
                const tx = g.x + (d==='Right'?speed:d==='Left'?-speed:0);
                const ty = g.y + (d==='Down'?speed:d==='Up'?-speed:0);
                return canMove(tx, ty);
            });
            if (dirs.length > 0) {
                g.dir = dirs[Math.floor(Math.random() * dirs.length)];
            } else {
                g.dir = ['Up','Down','Left','Right'][Math.floor(Math.random()*4)];
            }
        } else {
            g.x += dx;
            g.y += dy;
        }

        // Túnel para fantasmas
        if (g.x < 0) g.x = canvas.width;
        if (g.x > canvas.width) g.x = 0;
    });
}