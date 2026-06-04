# 3D Highway Drive

🎮 **3D Highway Drive** is a browser-based car driving game built with **HTML**, **CSS**, and **JavaScript**. It runs on an HTML5 `<canvas>` and is designed to work in any modern web browser without additional installation.

---

## 🚗 Project Purpose

This project teaches how to build a small web game using simple web technologies. It covers:

- HTML structure for a game interface
- CSS layout, styling, and responsive design
- JavaScript canvas rendering and animation
- Keyboard, mouse, touch, and button controls
- Game loops with `requestAnimationFrame`
- Collision detection and scoring systems
- Local storage to persist high scores

---

## 📁 Project Structure

```text
3D Car Driving Game/
  index.html
  README.md

  css/
    style.css

  js/
    script.js

  assets/
    images/
      vehicles/
        player-car.svg
        traffic-red.svg
        traffic-sport.svg
        traffic-truck.svg
      pickups/
        coin.svg
        fuel.svg
      scenery/
        roadside-tree.svg
    legacy/
      (backup or old image files)
```

---

## 🧩 Required Files and Data

### `index.html`

This is the main game page. It includes:

- The game canvas for rendering graphics
- Score HUD elements
- Start menu with difficulty, car, and mode options
- Pause and game over screens
- Mobile control buttons
- Hidden preload images for faster asset loading
- Links to CSS and JavaScript files

### `css/style.css`

Controls the visual presentation:

- Layout for game panels and screens
- Responsive appearance for desktop and mobile
- Button and HUD styling
- Background, road visuals, and animation polish

### `js/script.js`

Contains the game engine logic:

- Canvas setup and scaling
- Asset loading and image preloading
- Player input handling (keyboard, mouse, touch)
- Traffic and pickup spawning
- Collision detection
- Score, fuel, level, and nitro systems
- Game loop and animation frames
- Pause, restart, and menu behavior
- Local storage for saved scores

### `assets/images`

Needed image files for rendering the game:

- `vehicles/player-car.svg`
- `vehicles/traffic-red.svg`
- `vehicles/traffic-sport.svg`
- `vehicles/traffic-truck.svg`
- `pickups/coin.svg`
- `pickups/fuel.svg`
- `scenery/roadside-tree.svg`

> If you want a custom icon or favicon, add a small `favicon.ico` or SVG and link it in `index.html` inside `<head>`.

---

## 🎯 How to Run the Game

1. Open the project folder.
2. Double-click `index.html`.
3. The game loads in your browser.
4. Choose difficulty, car color, and road mode.
5. Click **Start Game**.

No web server or build step is required.

---

## ⌨️ Controls

| Action | Input |
|---|---|
| Move left | Left Arrow or A |
| Move right | Right Arrow or D |
| Nitro boost | Spacebar |
| Pause / Resume | P key or pause button |
| Mobile move left | On-screen left button |
| Mobile move right | On-screen right button |
| Mobile nitro | On-screen NITRO button |

---

## 🕹️ Gameplay Description

The player drives down a highway and must:

- Avoid traffic vehicles
- Collect coins to increase score
- Collect fuel cans before fuel runs out
- Use nitro for temporary speed boost
- Survive as long as possible

A crash with traffic or empty fuel ends the game.

---

## 📈 Game Mechanics

### Score

Score grows from:

- Driving distance
- Passing traffic safely
- Collecting coins
- Collecting fuel
- Performing near-miss maneuvers

### Fuel

Fuel decreases steadily over time. Collect fuel cans to refill and continue driving.

### Nitro

Nitro temporarily raises speed. Use it carefully because it drains over time and recharges when not active.

### Difficulty Modes

- **Easy**: lower traffic speed and fewer obstacles
- **Medium**: balanced challenge
- **Hard**: faster traffic and more difficult gameplay

### Road Modes

- **Clear**: standard day mode
- **Night**: dark environment with a headlight effect
- **Rain**: rainy visual atmosphere over the road

---

## 🛠️ Customization and Styling

To update the visual style:

- Edit `css/style.css` for colors, spacing, fonts, and layout
- Change the font link in `index.html` or use a local font
- Replace SVG images in `assets/images` to change vehicle and pickup art
- Add new levels, road assets, or UI panels by updating `index.html` and `js/script.js`

If you want a nicer icon:

1. Create `assets/images/favicon.ico`
2. Add this line to `<head>` in `index.html`:
   ```html
   <link rel="icon" href="assets/images/favicon.ico" type="image/x-icon">
   ```

---

## ✅ Notes for Developers

- Use the browser console to inspect errors when assets fail to load.
- Keep the image file paths correct, especially inside the preload `<img>` elements.
- The game uses `localStorage` for `highwayDriveHighScore` and `highwayDriveLastScore`.
- `index.html` must remain in the project root for relative file paths to work.

---

## 💡 Tips for Improvement

- Add sound effects using JavaScript `Audio` objects
- Introduce additional power-ups like shields or score multipliers
- Create more vehicle skins and road themes
- Add a real menu screen with instructions, credits, and settings
- Use a web server for local testing to avoid browser file restrictions

### Change Game Images

Replace the SVG files inside:

```text
assets/images/
```

Use the same file names if you do not want to update code references.

### Change Game Speed or Difficulty

Open:

```text
js/script.js
```

Find the `difficultySettings()` function. You can change:

- Starting speed.
- Traffic frequency.
- Fuel consumption.

### Change Colors or Layout

Open:

```text
css/style.css
```

The main theme colors are defined at the top in the `:root` section.

## Browser Storage

The game uses browser local storage to save:

- High score.
- Last score.

If you clear browser data, saved scores may reset.

## Troubleshooting

### Images are not loading

Make sure the folder structure is unchanged and image files are still inside:

```text
assets/images/
```

### Game does not start

Check that `index.html` links to:

```text
css/style.css
js/script.js
```

Also make sure JavaScript is enabled in the browser.

### Controls are not working

Click inside the game area once, then use the keyboard controls again. On mobile, use the visible on-screen buttons.

### Layout looks too large or small

Try opening the game in a modern browser and refresh the page. The CSS is responsive and should adjust to the screen size.

## Technologies Used

- HTML5
- CSS3
- JavaScript
- HTML5 Canvas
- SVG image assets
- Browser local storage

## Future Improvement Ideas

- Add sound effects and background music.
- Add more car skins.
- Add road obstacles.
- Add a countdown before game start.
- Add a leaderboard screen.
- Add garage unlocks using collected coins.
- Add more weather modes.

## Author

Created as a web-based 3D-style car driving game project using core frontend technologies.
