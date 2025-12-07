# FrontX - Real-Time Strategy Game

## Overview

FrontX is an online real-time strategy game focused on territorial control and alliance building. Players compete to expand their territory, build structures, and form strategic alliances across various maps based on real-world geography.

## Project Architecture

### Technology Stack
- **Frontend**: TypeScript, PixiJS (game rendering), Lit Components, Tailwind CSS, Webpack
- **Backend**: Node.js, TypeScript, Express, WebSockets
- **Architecture**: Master-worker cluster setup for game servers

### Project Structure
- `/src/client` - Frontend game client code
- `/src/server` - Backend game server code (Master + Workers)
- `/src/core` - Shared game logic between client and server
- `/resources` - Static assets (images, maps, sounds, etc.)
- `/static` - Pre-built static files for production serving
- `/tests` - Test files

### Server Architecture
The backend uses a cluster-based architecture:
- **Master Server** (port 3000): Handles HTTP/REST API, lobby management, and coordinates workers
- **Worker Servers** (ports 3001, 3002 in dev): Handle individual game instances via WebSockets
- In development mode: 2 workers
- In production mode: 20 workers

### Frontend Development
- Uses static-server.js for memory-efficient development (no webpack watch)
- Development port: 5000 (configured for Replit)
- Production: Static build served by Express

## Running the Project

### Development Mode
The project is configured to run automatically via the workflow. It starts:
1. Static server (port 5000) - serves pre-built frontend with API proxying
2. Master server (port 3000) - REST API and lobby management
3. Worker servers (ports 3001-3002) - game instances

The `npm run dev:static` command runs all servers concurrently.

### Build Commands
- `npm run build-dev` - Development build (may exceed memory on Replit)
- `npm run dev:static` - Run development servers

### Environment
- `GAME_ENV=dev` - Set automatically for development mode
- The game works without external services for basic development
- Some features (cosmetics, auth) require external API services

## Recent Changes (2025-12-05)

### In-Game UI Futuristic Theme Overhaul (Latest)
Updated all in-game HUD elements to match the FRONTX futuristic neon-glass military theme:

**New CSS Layer (ingame-ui.css):**
- Centralized in-game UI styling with `frontx-` prefixed classes
- Glass panel styles with backdrop blur and cyan neon borders
- Neon glow effects and animations (pulse, appear, tooltip)
- Complete styling for all major UI components

**Updated Components:**

**Leaderboard (top-left):**
- Glass panel background with cyan border glow
- Header with cyan text and shadow effects
- Row hover effects with subtle glow
- "My player" highlight with left border accent
- Unicode triangle sort indicators

**Right Sidebar (timer/controls):**
- Glass panel background with blur effect
- Timer display with neon cyan styling
- Warning state (red glow) for low time
- Settings and exit buttons with hover glow effects
- Replay buttons with consistent styling

**Left Sidebar:**
- Glass panel style with rounded right corners
- Team label with cyan theme
- Button hover effects with scale animation

**Control Panel (bottom-left resource HUD):**
- Resource boxes with neon labels
- Troop count with positive/neutral rate indicators
- Attack ratio slider with custom neon cyan gradient track
- Custom slider thumb with glow animation

**Action Buttons (bottom-center):**
- Base glass panel style with color variants (red, green, yellow, indigo, sky)
- Hover effects with corresponding color glow
- Icon scale animation on hover
- Consistent styling across all button types

**Player Panel (info/tooltip):**
- Glass panel with strong blur and glow
- Fade-in animation on appear
- Traitor ring animation for traitor players
- Close button with hover effect

**Files Modified:**
- `src/client/styles/layers/ingame-ui.css` - New comprehensive in-game UI stylesheet
- `src/client/styles.css` - Updated imports
- `src/client/graphics/layers/Leaderboard.ts` - Updated with FRONTX classes
- `src/client/graphics/layers/GameRightSidebar.ts` - Updated with FRONTX classes
- `src/client/graphics/layers/GameLeftSidebar.ts` - Updated with FRONTX classes
- `src/client/graphics/layers/ControlPanel.ts` - Updated with FRONTX classes and slider
- `src/client/components/ui/ActionButton.ts` - Updated with FRONTX button variants
- `src/client/graphics/layers/PlayerPanel.ts` - Updated with panel glow styling

---

## Previous Changes (2025-12-04)

### Game Loading Screen & Animation Improvements
Added full-screen futuristic loading screen and UI enhancements:

**Game Starting Modal (GameStartingModal.ts):**
- Transparent loading overlay that shows animated background behind content
- Loading content displayed in a semi-transparent box with blur backdrop
- FRONTX title with animated neon cyan glow and bloom effect
- "Loading..." text with pulse animation
- Animated progress bar (0-100%) with smooth filling animation
- Percentage display showing loading progress
- Loading steps with bullet indicators that complete as progress advances
- Fade-in/fade-out transitions for smooth appearance

**Animation Speed Fix (BackgroundGrid.ts):**
- Reduced line animation speed from 0.008+0.003 to 0.002+0.001 for smoother visuals
- Background lines now move at a more comfortable pace

**Modal UI Cyan Theme (Modal.ts, modal.css):**
- Dark background with cyan border glow
- Cyan header text with shadow effects
- Updated scrollbar styling with cyan theme
- All modal components now use consistent cyan color scheme

**Global UI Updates (styles.css):**
- Option cards with cyan theme styling
- Checkboxes updated to cyan color scheme
- Sliders/range inputs with cyan track and thumb colors
- News button notification with cyan styling
- All existing UI elements now match the futuristic cyan theme

**Files Modified:**
- `src/client/GameStartingModal.ts` - Complete loading screen redesign
- `src/client/graphics/BackgroundGrid.ts` - Animation speed reduction
- `src/client/components/baseComponents/Modal.ts` - Cyan theme styling
- `src/client/styles/components/modal.css` - Modal cyan theme
- `src/client/styles.css` - Global cyan theme updates

### UI/UX Bug Fixes and Responsive Design Improvements
Fixed critical UI issues and implemented responsive design:

**Critical Bug Fix:**
- Menu UI no longer remains visible during gameplay - added 'in-game' class toggle in Main.ts to properly hide menu elements when game starts

**Responsive Design Improvements:**
- All UI elements now scale properly using CSS clamp() functions for responsive sizing
- Join Next Game box, stats panels, account buttons all adapt to screen size
- World map background changed from 'contain' to 'cover' with responsive adjustments
- Added mobile-specific breakpoints at 640px and 480px

**Mobile Layout Fixes:**
- FRONTX title and account/stats boxes no longer overlap on small screens
- Header elements reposition properly on mobile devices
- Font sizes and padding scale down appropriately

**Connection Animation Enhancement:**
- Background animation now draws lines between real-world city locations instead of random positions
- Uses 15 major world cities: New York, London, Tokyo, Singapore, Sydney, Paris, Dubai, Mumbai, Sao Paulo, Toronto, Hong Kong, Frankfurt, Seoul, Los Angeles, Chicago
- Geographic lat/lon to screen coordinate conversion for accurate placement

**Animation Stability:**
- Fixed menu animation getting stuck when joining/leaving games
- Animation properly reinitializes when returning from game mode

**Files Modified:**
- `src/client/Main.ts` - in-game class toggling
- `src/client/styles.css` - main responsive styles
- `src/client/styles/layout/container.css` - container responsive styles
- `src/client/styles/layout/header.css` - header responsive styles
- `src/client/graphics/BackgroundGrid.ts` - location-based connection lines

### Menu UI Visual Design Enhancements
Enhanced the main menu UI with futuristic neon cyan design:

**Visual Changes Applied:**
- **World Map Background**: Added faint world map silhouette as background layer with 12% opacity
- **Username Input**: Now visible in left panel with cyan border glow styling
- **Enhanced Buttons**: All buttons have scale-up (3%) hover effect with cyan glow shadows
- **Dark Mode Toggle**: Hidden to simplify the menu interface
- **Theme Consistency**: Futuristic neon cyan (#00e6ff) on dark navy (#050816) throughout
- **Button Icons**: CREATE LOBBY and JOIN LOBBY buttons have icon indicators

**Technical Implementation:**
- Changes applied directly to `static/index.html` due to Replit memory constraints preventing webpack builds
- CSS-based visual enhancements in the HTML head section
- JavaScript to dynamically hide the dark mode button

**Files Modified:**
- `static/index.html` - Main entry point with visual improvements
- `resources/images/world-map-silhouette.png` - Background layer image

---

## Previous Changes (2025-11-27)

### Building Timer System
Added build/upgrade timers to prevent auto-clicker abuse:
- **City**: 10 seconds to build, 10 seconds to upgrade
- **Factory**: 20 seconds to build/upgrade
- **Port**: 30 seconds to build/upgrade
- **Missile Silo**: 40 seconds to build/upgrade
- **SAM Launcher**: 40 seconds to build/upgrade
- **Destroy Building**: 5 seconds (reduced from 30 seconds)

#### Configuration File
All building timers are now configured in a separate file:
- **Location**: `src/core/configuration/BuildingTimers.ts`
- Edit this file to change build/upgrade durations for any building type
- Uses TICKS_PER_SECOND constant (10 ticks = 1 second)

Technical changes:
- Created `BuildingTimers.ts` - centralized timer configuration
- Added `upgradeDuration` property to UnitInfo interface (Game.ts)
- Added `upgradeStartedAt` tracking for accurate upgrade progress bars
- Modified UpgradeStructureExecution.ts to support timed upgrades
- Buildings show "under construction" visual with progress bar during upgrade timers

Documentation added:
- `docs/HOW_TO_ADD_NEW_BUILDINGS.txt` - Guide for adding new building types

### UI Modernization
- Modern color scheme with amber/gold (#f59e0b) and purple (#8b5cf6) accents
- Updated footer with cleaner design and AGPL license notice
- Enhanced background with modern gradient overlays
- Smooth CSS transitions and animations

### Branding Updates
- Updated to "FrontX" branding throughout the UI
- Browser tab title shows "FrontX" (updated in all 35+ language files)
- Version display shows "FrontX - Build with passion"
- Removed experimental build notices

### Configuration Changes
- Extended game creation rate to 30 seconds in development mode (was 4 seconds)
- Location: `src/core/configuration/DevConfig.ts` line 21

### Footer Links Configuration
- Footer links are now configurable via `resources/config/links.json`
- Edit this file to set your own Privacy Policy, Terms of Service, Support, and Contact URLs
- Changes take effect on page reload (no rebuild required)

### Cosmetics Updates
- All skins/patterns are now free (no role_group restrictions)
- Cosmetics load locally in development mode from `static/cosmetics/cosmetics.json`
- Pattern names normalized to match schema requirements

## Known Issues in Replit Environment

1. **Webpack Build Memory**: Full webpack builds may exceed Replit memory limits. Using pre-built static files when possible.

2. **External Services**: Some features depend on external services that aren't available in development:
   - Authentication API - user login/profiles (cosmetics now load locally)

## Branding Guidelines

### Colors (Current - Futuristic Cyan Theme)
- Primary Cyan: #00e6ff (neon cyan)
- Background Navy: #050816 (dark navy)
- Glow Effects: rgba(0, 230, 255, 0.2-0.4) for shadows and highlights
- Text: Cyan with varying opacity for hierarchy

### Legacy Colors (Previous Design)
- Primary Gold: #f59e0b (amber-500)
- Crown Gold: #fbbf24 to #d97706 gradient
- Royal Purple: #8b5cf6 (violet-500)

## License

- Code: GNU Affero General Public License v3.0
- Assets: Creative Commons BY-SA 4.0

See LICENSE, LICENSE-ASSETS, and LICENSING.md for full details.
