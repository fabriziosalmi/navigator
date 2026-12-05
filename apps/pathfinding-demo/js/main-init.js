/**
 * Main initialization script for Navigator
 * Extracted from inline script for CSP compliance
 */

import { errorHandler } from './ErrorHandler.js';
import { configLoader, getConfig } from './ConfigLoader.js';
import { AudioManager } from './AudioManager.js';
import { LayerManager } from './LayerManager.js';
import { GridLockSystem } from './GridLockSystem.js';
import { NavigationController } from './NavigationController.js';
import { GestureDetector } from './GestureDetector.js';
import { DOMLODManager } from './DOMLODManager.js';
import { VisualEffects } from './VisualEffects.js';
import { AdaptiveNavigationSystem } from './AdaptiveNavigationSystem.js';
import { AdaptiveNavigationHUD } from './AdaptiveNavigationHUD.js';
import { LightBeamSystem } from './LightBeamSystem.js';
import { VoiceCommandModule } from './VoiceCommandModule.js';
import { NavigationHistoryHUD } from './NavigationHistoryHUD.js';
import { GestureLED } from './GestureLED.js';
import { InterfaceStatusHUD } from './InterfaceStatusHUD.js';
import { CarouselMomentum } from './CarouselMomentum.js';
import CONFIG from './config.js';
import { escapeHtml } from './utils/html.js';

// Debug logging system
const debugLog = [];
const MAX_DEBUG_ENTRIES = 50;

function addDebugEntry(message, type = 'info') {
    const timestamp = new Date().toLocaleTimeString();
    const entry = { message, type, timestamp };

    debugLog.unshift(entry);
    if (debugLog.length > MAX_DEBUG_ENTRIES) {
        debugLog.pop();
    }

    updateDebugUI();
}

function updateDebugUI() {
    // Update old panel (hidden)
    const logContainer = document.getElementById('debug-log');
    if (logContainer) {
        // slopless-disable-next-line VBC-070 -- type, timestamp and message are escaped
        logContainer.innerHTML = debugLog.map(entry => `
            <div class="debug-entry ${escapeHtml(entry.type)}">
                <span class="debug-timestamp">[${escapeHtml(entry.timestamp)}]</span> ${escapeHtml(entry.message)}
            </div>
        `).join('');
    }

    // Update quantum HUD ticker
    const hudTicker = document.getElementById('hud-ticker-text');
    if (hudTicker) {
        const recentEntry = debugLog[0];
        if (recentEntry) {
            const icon = recentEntry.type === 'gesture' ? '→' : recentEntry.type === 'layer' ? '↕' : '⚠';
            hudTicker.textContent = `${icon} ${recentEntry.message}`;
        }
    }
}

// Initialize audio
const audioManager = new AudioManager();

// Initialize Adaptive Navigation System
const adaptiveNav = new AdaptiveNavigationSystem();

/**
 * Apply configuration values from YAML to existing CONFIG object
 * This bridges config.yaml with legacy CONFIG usage
 */
function applyConfigValues() {
    // console.log('🔧 Applying configuration values...');
    
    // Apply performance settings
    CONFIG.performance = CONFIG.performance || {};
    CONFIG.performance.targetFPS = getConfig('performance.target_fps', 60);
    CONFIG.performance.idleTimeout = getConfig('performance.idle_timeout_ms', 15000);
    
    // Apply gesture settings
    CONFIG.camera = CONFIG.camera || {};
    CONFIG.camera.minDetectionConfidence = getConfig('gestures.detection.min_detection_confidence', 0.7);
    CONFIG.camera.minTrackingConfidence = getConfig('gestures.detection.min_tracking_confidence', 0.5);
    CONFIG.camera.modelComplexity = getConfig('gestures.detection.model_complexity', 1);
    CONFIG.camera.maxNumHands = getConfig('gestures.detection.max_num_hands', 1);
    
    // Apply navigation settings
    CONFIG.navigation = CONFIG.navigation || {};
    CONFIG.navigation.transitionDuration = getConfig('navigation.cards.transition_duration_ms', 600);
    CONFIG.navigation.momentumEnabled = getConfig('navigation.momentum.enabled', true);
    CONFIG.navigation.momentumFriction = getConfig('navigation.momentum.friction', 0.92);
    
    // Apply gesture recognition
    CONFIG.gestures = CONFIG.gestures || {};
    CONFIG.gestures.minSwipeDistance = getConfig('gestures.recognition.swipe.min_distance', 0.08);
    CONFIG.gestures.maxSwipeTime = getConfig('gestures.recognition.swipe.max_time_ms', 800);
    CONFIG.gestures.swipeCooldown = getConfig('gestures.recognition.swipe.cooldown_ms', 300);
    CONFIG.gestures.thumbsUpDuration = getConfig('gestures.recognition.thumbs_up.hold_duration_ms', 1000);
    CONFIG.gestures.confirmCooldown = getConfig('gestures.recognition.thumbs_up.cooldown_ms', 2000);
    CONFIG.gestures.shakeThreshold = getConfig('gestures.recognition.shake.threshold_count', 3);
    CONFIG.gestures.shakeTimeWindow = getConfig('gestures.recognition.shake.time_window_ms', 1500);
    
    // Apply grid lock settings
    CONFIG.gridLock = CONFIG.gridLock || {};
    CONFIG.gridLock.enabled = getConfig('gestures.grid_lock.enabled', true);
    CONFIG.gridLock.cellSize = getConfig('gestures.grid_lock.cell_size', 0.15);
    CONFIG.gridLock.accumulatorDecay = getConfig('gestures.grid_lock.accumulator_decay', 0.85);
    CONFIG.gridLock.intentThreshold = getConfig('gestures.grid_lock.intent_threshold', 0.3);
    CONFIG.gridLock.deadZone = getConfig('gestures.grid_lock.dead_zone', 0.05);
    
    // Apply audio settings
    CONFIG.audio = CONFIG.audio || {};
    CONFIG.audio.enabled = getConfig('audio.enabled', true);
    CONFIG.audio.masterVolume = getConfig('audio.master_volume', 0.3);
    CONFIG.audio.spatialEnabled = getConfig('audio.spatial_audio.enabled', true);
    CONFIG.audio.spatialRolloff = getConfig('audio.spatial_audio.rolloff_factor', 1.5);
    
    // Apply visual effects
    CONFIG.visualEffects = CONFIG.visualEffects || {};
    CONFIG.visualEffects.enabled = getConfig('visual_effects.enabled', true);
    CONFIG.visualEffects.performanceMode = getConfig('visual_effects.performance_mode', 'medium');
    CONFIG.visualEffects.particleCount = getConfig('visual_effects.particles.max_count', 100);
    CONFIG.visualEffects.blurAmount = getConfig('visual_effects.blur.inactive_cards_px', 12);
    
    // Apply UI settings
    CONFIG.ui = CONFIG.ui || {};
    CONFIG.ui.debug = getConfig('ui.debug.enabled', false);
    CONFIG.ui.consoleLogging = getConfig('ui.debug.console_logging', true);
    
    // Apply LOD settings
    CONFIG.lod = CONFIG.lod || {};
    CONFIG.lod.enabled = getConfig('performance.lod.enabled', true);
    CONFIG.lod.nearDistance = getConfig('performance.lod.near_distance', 2);
    CONFIG.lod.mediumDistance = getConfig('performance.lod.medium_distance', 4);
    
    if (CONFIG.ui.debug) {
        console.log('✅ Configuration applied:', {
            fps: CONFIG.performance.targetFPS,
            gestureConf: CONFIG.camera.minDetectionConfidence,
            audio: CONFIG.audio.masterVolume,
            debug: CONFIG.ui.debug
        });
    }
}

// Move adaptive HUD to quantum HUD
const adaptiveHUD = new AdaptiveNavigationHUD(adaptiveNav);
// Reparent HUD to quantum HUD adaptive section
setTimeout(() => {
    const hudContainer = document.querySelector('.adaptive-progress-bar');
    const quantumHudSlot = document.getElementById('adaptive-hud-quantum');
    if (hudContainer && quantumHudSlot) {
        quantumHudSlot.appendChild(hudContainer);
    }
}, 100);

// Initialize visual effects (Blade Runner/Akira aesthetics)
const visualFX = new VisualEffects();

// Initialize light beam system
const lightBeams = new LightBeamSystem();

// Initialize gesture detector (with glitch suppression)
const gestureDetector = new GestureDetector();

// Initialize navigation history HUD
const navHistory = new NavigationHistoryHUD(5);

// Initialize Gesture LED (cybernetic feedback)
const gestureLED = new GestureLED();

// Initialize Interface Status HUD
const interfaceHUD = new InterfaceStatusHUD();

// Initialize voice command module (will be activated after camera starts)
let voiceCommands = null;

// Function to update quantum HUD layer info
function updateQuantumHUD(layerName) {
    const config = CONFIG.layers[layerName] || { label: layerName, icon: '❓' };

    // Update layer name in HUD
    const hudLayerName = document.getElementById('hud-layer-name');
    if (hudLayerName) {
        hudLayerName.textContent = config.label;
        // Set category color
        const categoryColors = {
            'video': '#ff0064',
            'news': '#ffa500',
            'images': '#ff00ff',
            'games': '#00ff00',
            'apps': '#0064ff',
            'settings': '#969696'
        };
        hudLayerName.style.color = categoryColors[layerName] || '#00ffff';
        hudLayerName.style.textShadow = `0 0 12px ${categoryColors[layerName] || '#00ffff'}40`;
    }

    // Update layer meta (position)
    const hudLayerMeta = document.getElementById('hud-layer-meta');
    if (hudLayerMeta) {
        const layerIndex = Object.keys(CONFIG.layers).indexOf(layerName) + 1;
        const totalLayers = Object.keys(CONFIG.layers).length;
        hudLayerMeta.textContent = `Layer ${layerIndex}/${totalLayers}`;
    }

    // Also update old WOW label if present (fallback)
    const wowLabel = document.getElementById('layer-wow-label');
    if (wowLabel) {
        const wowLayerName = wowLabel.querySelector('.wow-layer-name');
        const wowIcon = wowLabel.querySelector('.wow-icon');
        if (wowLayerName) {
            wowLayerName.textContent = config.label;
        }
        if (wowIcon) {
            wowIcon.textContent = config.icon;
        }
    }
}

// Initialize layer manager
const layerManager = new LayerManager({
    initialLayer: CONFIG.navigation.initialLayer,
    onLayerChange: (layerName) => {
        audioManager.playSuccess();
        addDebugEntry(`Layer changed to: ${layerName}`, 'layer');
        update3DLayerPositions();
        updateQuantumHUD(layerName);
        updateDOMLOD(); // Update LOD when layer changes

        // Update total cards count in HUD
        const hudTotalCards = document.getElementById('hud-total-cards');
        if (hudTotalCards) {
            const activeCards = document.querySelectorAll('.layer.active .card');
            hudTotalCards.textContent = activeCards.length;
        }

        // Data stream visual effect (aggiornamento dati visibile) - DISABLED FOR CLEANER UI
        /*
        const startX = Math.random() * window.innerWidth;
        const startY = Math.random() < 0.5 ? 0 : window.innerHeight;
        const targetX = window.innerWidth / 2;
        const targetY = window.innerHeight / 2;
        const colors = ['#00ff00', '#00ffff', '#ff00ff', '#ffff00'];
        const color = colors[Math.floor(Math.random() * colors.length)];

        visualFX.createDataStream(startX, startY, targetX, targetY, color, () => {
            // Ripple effect on impact
            visualFX.createRipple(targetX, targetY, color);
            audioManager.playDataPing(0, 0);
        });
        */
    },
    onCardChange: (index, direction) => {
        audioManager.playCardSelect();
        addDebugEntry(`Card ${index + 1} (direction: ${direction})`, 'gesture');
        updateDOMLOD(); // Update LOD when card changes

        // Update quantum HUD card counter
        const hudCurrentCard = document.getElementById('hud-current-card');
        if (hudCurrentCard) {
            hudCurrentCard.textContent = index + 1;
        }

        // Highlight sound with spatial position
        const cardX = direction > 0 ? 0.3 : -0.3;
        audioManager.playHighlight(cardX, 0);
    }
});

// Initialize quantum HUD with initial values
updateQuantumHUD('video');

// Set total cards in HUD
const hudTotalCards = document.getElementById('hud-total-cards');
if (hudTotalCards) {
    hudTotalCards.textContent = document.querySelectorAll('.layer.active .card').length;
}

// Dynamic Background Effects System
const dynamicBg = document.getElementById('dynamic-background');
let navigationVelocity = 0;
let lastNavigationTime = 0;
let velocityDecayTimer = null;

function updateDynamicBackground() {
    // Skip if dynamic background is disabled
    if (!dynamicBg) {
        return;
    }
    
    const now = Date.now();
    const timeSinceLastNav = now - lastNavigationTime;

    // Calculate velocity (navigations per second)
    if (timeSinceLastNav < 1000) {
        navigationVelocity = Math.min(10, navigationVelocity + 1);
    } else {
        navigationVelocity = Math.max(0, navigationVelocity - 0.5);
    }

    // Apply effects based on velocity (only if element exists)
    if (dynamicBg) {
        if (navigationVelocity > 5) {
            dynamicBg.classList.add('high-velocity');
            dynamicBg.classList.add('active');
        } else if (navigationVelocity > 2) {
            dynamicBg.classList.remove('high-velocity');
            dynamicBg.classList.add('active');
        } else if (navigationVelocity > 0.5) {
            dynamicBg.classList.remove('high-velocity');
            dynamicBg.classList.add('active');
        } else {
            dynamicBg.classList.remove('high-velocity');
            dynamicBg.classList.remove('active');
        }
    }

    // Clear existing timer
    if (velocityDecayTimer) {
        clearTimeout(velocityDecayTimer);
    }

    // Schedule velocity decay
    velocityDecayTimer = setTimeout(() => {
        if (Date.now() - lastNavigationTime > 2000) {
            navigationVelocity = 0;
            if (dynamicBg) {
                dynamicBg.classList.remove('high-velocity');
                dynamicBg.classList.remove('active');
            }
        }
    }, 2000);
}

function onNavigationEvent() {
    lastNavigationTime = Date.now();
    updateDynamicBackground();
}

// Initialize grid lock system
const gridLock = new GridLockSystem(CONFIG.gridLock);

// Initialize navigation controller
const navController = new NavigationController(layerManager, {
    onNavigate: (event) => {
        addDebugEntry(`Nav: ${event.type}`, 'gesture');
        gestureLED.pulse(); // Activate LED on navigation
        onNavigationEvent();
    }
});

navController.init('cards-viewport');

// Initialize Carousel Momentum Controller
const carouselMomentum = new CarouselMomentum(navController);

// Initialize DOM LOD Manager for foveated rendering
const domLODManager = new DOMLODManager({
    enabled: CONFIG.domLOD.enabled,
    activeRadius: CONFIG.domLOD.activeRadius,
    adjacentRadius: CONFIG.domLOD.adjacentRadius,
    nearbyRadius: CONFIG.domLOD.nearbyRadius,
    distantRadius: CONFIG.domLOD.distantRadius,
    updateInterval: CONFIG.domLOD.updateInterval
});

// Function to update DOM LOD for current layer
function updateDOMLOD() {
    const currentLayerName = layerManager.getCurrentLayer();
    const layerContainer = document.getElementById(`layer-${currentLayerName}`);
    if (!layerContainer) {
        return;
    }

    const cards = layerContainer.querySelectorAll('.card');
    const currentCardIndex = layerManager.getCurrentCardIndex();
    const totalCards = cards.length;

    // Initialize or update LOD manager
    domLODManager.init(cards);
    domLODManager.update(currentCardIndex);

    // Update card positions for 5-card layout using requestAnimationFrame
    requestAnimationFrame(() => {
        cards.forEach((card, index) => {
            // Calculate circular distance
            const directDistance = Math.abs(index - currentCardIndex);
            const wrapDistance = totalCards - directDistance;
            const distance = Math.min(directDistance, wrapDistance);

            // Determine if card is before or after current
            const isAfter = (index > currentCardIndex && directDistance <= wrapDistance) ||
                           (index < currentCardIndex && directDistance > wrapDistance);

            // Remove all position classes
            card.classList.remove('center', 'left', 'right', 'left-2', 'right-2', 'hidden');

            // Assign position class based on distance
            if (distance === 0) {
                card.classList.add('center');
            } else if (distance === 1) {
                card.classList.add(isAfter ? 'right' : 'left');
            } else if (distance === 2) {
                card.classList.add(isAfter ? 'right-2' : 'left-2');
            } else {
                card.classList.add('hidden');
            }
        });
    });

    // Log stats
    const stats = domLODManager.getStats();
    addDebugEntry(`LOD: ${stats.activeCards}A ${stats.adjacentCards}Ad ${stats.nearbyCards}N ${stats.hiddenCards}H`, 'info');
}

// 3D Layer positioning system
function update3DLayerPositions() {
    const layerNames = layerManager.getLayerNames();
    const currentLayerName = layerManager.getCurrentLayer();
    const currentIndex = layerNames.indexOf(currentLayerName);

    layerNames.forEach((layerName, index) => {
        const layerContainer = document.getElementById(`layer-${layerName}`);
        if (!layerContainer) {
            return;
        }

        // Remove all position classes
        layerContainer.classList.remove('active', 'front-1', 'back-1', 'back-2', 'far-back');

        const diff = index - currentIndex;

        if (diff === 0) {
            // Current layer - in focus
            layerContainer.classList.add('active');
        } else if (diff === 1) {
            // Next layer - slightly behind
            layerContainer.classList.add('back-1');
        } else if (diff === 2) {
            // Two layers behind
            layerContainer.classList.add('back-2');
        } else if (diff > 2) {
            // Far back
            layerContainer.classList.add('far-back');
        } else if (diff === -1) {
            // Previous layer - fading forward
            layerContainer.classList.add('front-1');
        } else {
            // Far forward
            layerContainer.classList.add('far-back');
        }
    });

    addDebugEntry(`3D Update: ${currentLayerName} at depth 0`, 'layer');
}

// Button controls with spatial audio and visual effects
document.getElementById('prev-btn').addEventListener('click', () => {
    audioManager.playGrab(-0.5, -0.8);
    audioManager.playWhoosh(-0.3, 0, 0.5);
    lightBeams.createBeam('left', 0.5);
    navController.navigateCard(-1);
    navHistory.addAction('card-left', 'gesture');
});

document.getElementById('next-btn').addEventListener('click', () => {
    audioManager.playGrab(0.5, -0.8);
    audioManager.playWhoosh(0.3, 0, 0.5);
    lightBeams.createBeam('right', 0.5);
    navController.navigateCard(1);
    navHistory.addAction('card-right', 'gesture');
});

document.getElementById('layer-up').addEventListener('click', () => {
    audioManager.playGrab(0, -0.8);
    audioManager.playWhoosh(0, 0.3, 0.5);
    lightBeams.createVerticalBeam('up', 0.5);
    navController.navigateLayer(-1);
    navHistory.addAction('layer-up', 'gesture');
});

document.getElementById('layer-down').addEventListener('click', () => {
    audioManager.playGrab(0, -0.8);
    audioManager.playWhoosh(0, -0.3, 0.5);
    lightBeams.createVerticalBeam('down', 0.5);
    navController.navigateLayer(1);
    navHistory.addAction('layer-down', 'gesture');
});

// Tab controls
document.querySelectorAll('.layer-tab').forEach(tab => {
    tab.addEventListener('click', () => {
        navController.switchToLayer(tab.dataset.layer);
        audioManager.playCardHover();
    });
});

// Confirmation buttons
document.getElementById('confirm-yes').addEventListener('click', () => {
    navController.confirmYes();
});

document.getElementById('confirm-no').addEventListener('click', () => {
    navController.confirmNo();
});

// ========================================
// MOMENTUM SCROLL - Touch/Mouse Handlers
// ========================================

const cardsViewport = document.getElementById('cards-viewport');
let isTouchActive = false;

// Touch events
cardsViewport.addEventListener('touchstart', (e) => {
    const touch = e.touches[0];
    carouselMomentum.startGesture(touch.clientX, touch.clientY);
    isTouchActive = true;
}, { passive: true });

cardsViewport.addEventListener('touchmove', (e) => {
    if (!isTouchActive) {
        return;
    }
    const touch = e.touches[0];
    carouselMomentum.updateGesture(touch.clientX, touch.clientY);
}, { passive: true });

cardsViewport.addEventListener('touchend', () => {
    if (!isTouchActive) {
        return;
    }
    carouselMomentum.endGesture();
    isTouchActive = false;
}, { passive: true });

cardsViewport.addEventListener('touchcancel', () => {
    carouselMomentum.cancel();
    isTouchActive = false;
}, { passive: true });

// Mouse events (for desktop testing)
let isMouseDown = false;

cardsViewport.addEventListener('mousedown', (e) => {
    carouselMomentum.startGesture(e.clientX, e.clientY);
    isMouseDown = true;
});

cardsViewport.addEventListener('mousemove', (e) => {
    if (!isMouseDown) {
        return;
    }
    carouselMomentum.updateGesture(e.clientX, e.clientY);
});

cardsViewport.addEventListener('mouseup', () => {
    if (!isMouseDown) {
        return;
    }
    carouselMomentum.endGesture();
    isMouseDown = false;
});

cardsViewport.addEventListener('mouseleave', () => {
    if (isMouseDown) {
        carouselMomentum.cancel();
        isMouseDown = false;
    }
});

// Keyboard controls (Arrow keys + WASD)
window.addEventListener('keydown', (e) => {
    if (navController.isConfirmationPending()) {
        if (e.key === 'Enter' || e.key.toLowerCase() === 'y') {
            navController.confirmYes();
        } else if (e.key === 'Escape' || e.key.toLowerCase() === 'n') {
            navController.confirmNo();
        }
        return;
    }

    // Horizontal navigation (card swipe)
    if (e.key === 'ArrowLeft' || e.key.toLowerCase() === 'a') {
        gestureLED.pulse(); // LED feedback
        navController.navigateCard(-1);
        lightBeams.createBeam('left', 0.5);
        navHistory.addAction('card-left', 'keyboard');
    }
    if (e.key === 'ArrowRight' || e.key.toLowerCase() === 'd') {
        gestureLED.pulse(); // LED feedback
        navController.navigateCard(1);
        lightBeams.createBeam('right', 0.5);
        navHistory.addAction('card-right', 'keyboard');
    }

    // Vertical navigation (layer change)
    if (e.key === 'ArrowUp' || e.key.toLowerCase() === 'w') {
        gestureLED.pulse(); // LED feedback
        navController.navigateLayer(-1);
        lightBeams.createVerticalBeam('up', 0.5);
        navHistory.addAction('layer-up', 'keyboard');
    }
    if (e.key === 'ArrowDown' || e.key.toLowerCase() === 's') {
        gestureLED.pulse(); // LED feedback
        navController.navigateLayer(1);
        lightBeams.createVerticalBeam('down', 0.5);
        navHistory.addAction('layer-down', 'keyboard');
    }

    // Voice commands toggle
    if (e.key.toLowerCase() === 'm' && voiceCommands) {
        const isListening = voiceCommands.toggle();
        addDebugEntry(`🎤 Voice commands ${isListening ? 'ON' : 'OFF'}`, 'info');
    }
    
    // Interface HUD toggle
    if (e.key.toLowerCase() === 'h') {
        interfaceHUD.toggle();
        addDebugEntry('🎛️ Interface HUD toggled', 'info');
    }

    // Other shortcuts (f = fullscreen, v = webcam toggle)
    // Note: 'd' and 'a' are reserved for WASD navigation
    if (e.key === 'f') {
        navController.toggleFullscreen();
    }
    // if (e.key === 'd') navController.deleteCurrentCard(); // Disabled - conflicts with WASD
    if (e.key === 'v') {
        document.getElementById('webcam').classList.toggle('visible');
    }
});

/**
 * UPDATE GESTURE INDICATOR
 * Shows which gestures are available based on current mode
 */
function updateGestureIndicator(mode) {
    const pointHint = document.getElementById('point-hint');
    const pinchHint = document.getElementById('pinch-hint');
    const fistHint = document.getElementById('fist-hint');
    const openHint = document.getElementById('open-hint');

    // Reset all
    [pointHint, pinchHint, fistHint, openHint].forEach(hint => {
        hint.classList.remove('active', 'disabled', 'locked');
    });

    // Check current adaptive level
    const currentLevel = adaptiveNav.getCurrentLevel();

    switch (mode) {
        case 'navigation':
            // Show available gestures based on level
            pointHint.classList.add('active');
            pointHint.querySelector('.gesture-context').textContent = 'Hold 2s to focus';

            if (currentLevel >= 2) {
                pinchHint.querySelector('.gesture-context').textContent = 'Zoom or fan cards';
            } else {
                pinchHint.classList.add('locked');
                pinchHint.querySelector('.gesture-context').textContent = '🔒 Level 2';
            }

            if (currentLevel >= 3) {
                fistHint.querySelector('.gesture-context').textContent = 'Start collapse';
                openHint.querySelector('.gesture-context').textContent = 'Trigger explosion';
            } else {
                fistHint.classList.add('locked');
                fistHint.querySelector('.gesture-context').textContent = '🔒 Level 3';
                openHint.classList.add('locked');
                openHint.querySelector('.gesture-context').textContent = '🔒 Level 3';
            }
            break;

        case 'focus':
            // In focus mode, only point and open hand active
            pointHint.classList.add('active');
            pointHint.querySelector('.gesture-context').textContent = 'Focusing...';
            pinchHint.classList.add('disabled');
            fistHint.classList.add('disabled');
            if (currentLevel >= 3) {
                openHint.classList.add('active');
                openHint.querySelector('.gesture-context').textContent = 'Exit focus';
            } else {
                openHint.classList.add('locked');
            }
            break;

        case 'singularity':
            // In singularity mode, only open hand active
            pointHint.classList.add('disabled');
            pinchHint.classList.add('disabled');
            fistHint.classList.add('disabled');
            if (currentLevel >= 3) {
                openHint.classList.add('active');
                openHint.querySelector('.gesture-context').textContent = 'Explode cards';
            } else {
                openHint.classList.add('locked');
            }
            break;

        case 'point':
            // Point gesture detected
            pointHint.classList.add('active');
            pointHint.querySelector('.gesture-context').textContent = 'Keep holding...';
            break;

        case 'pinch':
            // Pinch gesture active
            if (currentLevel >= 2) {
                pinchHint.classList.add('active');
                pinchHint.querySelector('.gesture-context').textContent = 'Zooming...';
            }
            break;

        default:
            // Default navigation state
            break;
    }
}

// Hand tracking with MediaPipe
const webcam = document.getElementById('webcam');

const hands = new Hands({
    locateFile: (file) => `https://cdn.jsdelivr.net/npm/@mediapipe/hands/${file}`
});

hands.setOptions({
    maxNumHands: CONFIG.camera.maxNumHands,
    modelComplexity: CONFIG.camera.modelComplexity,
    minDetectionConfidence: CONFIG.camera.minDetectionConfidence,
    minTrackingConfidence: CONFIG.camera.minTrackingConfidence
});

// Gesture state tracking
let thumbsUpStartTime = null;
let lastConfirmTime = 0;
const THUMBS_UP_DURATION = CONFIG.gestures.thumbsUpDuration;
const CONFIRM_COOLDOWN = CONFIG.gestures.confirmCooldown;

let indexShakes = [];
const SHAKE_THRESHOLD = CONFIG.gestures.shakeThreshold;
const SHAKE_TIME_WINDOW = CONFIG.gestures.shakeTimeWindow;

hands.onResults((results) => {
    if (results.multiHandLandmarks && results.multiHandLandmarks.length > 0) {
        const landmarks = results.multiHandLandmarks[0];

        document.getElementById('hand-status').className = 'status-dot active';
        document.getElementById('hand-state').textContent = 'Detected';

        // Update quantum HUD hand status
        const hudHandStatus = document.getElementById('hud-hand-status');
        const hudHandText = document.getElementById('hud-hand-text');
        if (hudHandStatus) {
            hudHandStatus.classList.add('active');
        }
        if (hudHandText) {
            hudHandText.textContent = 'Detected';
        }
        
        // Update Interface Status HUD - gesture active
        interfaceHUD.updateGesture(true, 'Tracking');

        // Get hand position for Hand Aura
        const palmBase = landmarks[0];
        const handX = palmBase.x * window.innerWidth;
        const handY = palmBase.y * window.innerHeight;

        // Detect gestures (con glitch suppression)
        const timestamp = Date.now();

        // Check which gestures are available at current adaptive level
        const currentLevel = adaptiveNav.getCurrentLevel();
        const isPinch = currentLevel >= 2 ? gestureDetector.detectPinch(landmarks, timestamp) : false;
        const isFist = currentLevel >= 3 ? gestureDetector.detectFist(landmarks, timestamp) : false;
        const isOpenHand = currentLevel >= 3 ? gestureDetector.detectOpenHand(landmarks, timestamp) : false;
        const isThumbsUp = gestureDetector.detectThumbsUp(landmarks, timestamp);
        const isPoint = gestureDetector.detectPoint(landmarks, timestamp); // Always available (L1)
        const indexPosition = gestureDetector.getIndexFingerPosition(landmarks);

        // Update Hand Aura based on gesture state
        let auraMode = 'navigation';
        if (gestureDetector.focusModeActive) {
            auraMode = 'focus';
        } else if (isPinch) {
            auraMode = 'pinch';
        } else if (isPoint) {
            auraMode = 'point';
        }
        visualFX.updateHandPosition(handX, handY, auraMode);

        // Log gesture detection and update Interface HUD
        if (isPinch) {
            addDebugEntry('👌 Pinch detected', 'gesture');
            interfaceHUD.updateGesture(true, 'Pinch');
        }
        if (isFist) {
            addDebugEntry('✊ Fist detected', 'gesture');
            interfaceHUD.updateGesture(true, 'Fist');
        }
        if (isThumbsUp) {
            addDebugEntry('👍 Thumbs up detected', 'gesture');
            interfaceHUD.updateGesture(true, 'Thumbs Up');
        }
        if (isPoint) {
            addDebugEntry('👆 Point detected', 'gesture');
            interfaceHUD.updateGesture(true, 'Point');
        }
        if (isOpenHand) {
            addDebugEntry('🖐️ Open hand detected', 'gesture');
            interfaceHUD.updateGesture(true, 'Open Hand');
        }

        // Detect locked gestures and provide feedback
        if (currentLevel < 2 && gestureDetector.detectPinch(landmarks, timestamp)) {
            adaptiveNav.recordError('locked_gesture', 'pinch');
            addDebugEntry('🔒 Pinch locked - Reach L2 to unlock', 'error');
        }
        if (currentLevel < 3 && gestureDetector.detectFist(landmarks, timestamp)) {
            adaptiveNav.recordError('locked_gesture', 'fist');
            addDebugEntry('🔒 Fist locked - Reach L3 to unlock', 'error');
        }
        if (currentLevel < 3 && gestureDetector.detectOpenHand(landmarks, timestamp)) {
            adaptiveNav.recordError('locked_gesture', 'open');
            addDebugEntry('🔒 Open hand locked - Reach L3 to unlock', 'error');
        }

        // Track thumbs up duration
        if (isThumbsUp) {
            if (!thumbsUpStartTime) {
                thumbsUpStartTime = Date.now();
            }
        } else {
            thumbsUpStartTime = null;
        }

        // Track index finger shakes (left-right movement)
        gestureDetector.trackIndexShake(indexPosition);

        // Handle confirmation gestures
        if (navController.isConfirmationPending()) {
            // Update progress UI
            const thumbsUpProgress = document.getElementById('thumbs-up-progress');
            const shakeProgress = document.getElementById('shake-progress');
            const shakeCount = document.getElementById('shake-count');
            const progressFill = document.getElementById('thumbs-progress-fill');

            if (isThumbsUp && thumbsUpStartTime) {
                const elapsed = Date.now() - thumbsUpStartTime;
                const progress = Math.min(100, (elapsed / THUMBS_UP_DURATION) * 100);

                thumbsUpProgress.style.display = 'block';
                shakeProgress.style.display = 'none';
                progressFill.style.width = progress + '%';
            } else {
                thumbsUpProgress.style.display = 'none';
            }

            const recentShakes = gestureDetector.countRecentShakes();
            if (recentShakes > 0) {
                shakeProgress.style.display = 'block';
                shakeCount.textContent = recentShakes;
            }

            const now = Date.now();
            const timeSinceLastConfirm = now - lastConfirmTime;

            // YES: Thumbs up for 1 second (with cooldown mitigation)
            if (thumbsUpStartTime && (now - thumbsUpStartTime) >= THUMBS_UP_DURATION) {
                if (timeSinceLastConfirm >= CONFIRM_COOLDOWN) {
                    navController.confirmYes();
                    audioManager.playSuccess();
                    addDebugEntry('✅ Confirmed YES (thumbs up)', 'gesture');
                    lastConfirmTime = now;
                    thumbsUpStartTime = null;
                    thumbsUpProgress.style.display = 'none';
                } else {
                    // Cooldown active - prevent spam
                    const cooldownRemaining = ((CONFIRM_COOLDOWN - timeSinceLastConfirm) / 1000).toFixed(1);
                    addDebugEntry(`⏳ Cooldown: ${cooldownRemaining}s`, 'info');
                    thumbsUpStartTime = null;
                    thumbsUpProgress.style.display = 'none';
                }
            }
            // NO: Shake index finger 3 times
            else if (recentShakes >= SHAKE_THRESHOLD) {
                navController.confirmNo();
                audioManager.playError();
                addDebugEntry('❌ Confirmed NO (shake)', 'gesture');
                indexShakes = [];
                shakeProgress.style.display = 'none';
            }
        } else {
            // KAMEHAMEHA FOCUS MODE - Point gesture held for 2 seconds
            if (isPoint) {
                const indexTip = landmarks[8];
                const fingerX = indexTip.x * window.innerWidth;
                const fingerY = indexTip.y * window.innerHeight;

                gestureDetector.startFocusMode({ x: fingerX, y: fingerY });
                updateGestureIndicator('point');

                if (gestureDetector.shouldActivateFocus() && !gestureDetector.focusModeActive) {
                    gestureDetector.focusModeActive = true;
                    updateGestureIndicator('focus');

                    // Get current card position
                    const centerX = window.innerWidth / 2;
                    const centerY = window.innerHeight / 2;

                    // Start Kamehameha beam
                    visualFX.startKamehamehaFocus(fingerX, fingerY, centerX, centerY);
                    audioManager.playDataPing(0, 0);
                    addDebugEntry('⚡ KAMEHAMEHA FOCUS ACTIVATED', 'gesture');

                    // Blur and push away other cards
                    document.querySelectorAll('.card:not(.center)').forEach(card => {
                        card.style.filter = 'blur(10px)';
                        card.style.transform = card.style.transform.replace(/scale\([^)]+\)/, 'scale(0.6)');
                    });

                    // Expand focused card
                    const centerCard = document.querySelector('.card.center');
                    if (centerCard) {
                        centerCard.style.transform = 'scale(1.2)';
                        centerCard.style.zIndex = '1000';
                    }
                }
            } else {
                // Exit focus mode
                if (gestureDetector.focusModeActive) {
                    gestureDetector.resetFocusMode();
                    visualFX.stopKamehamehaFocus();
                    updateGestureIndicator('navigation');
                    addDebugEntry('🔚 Focus mode ended', 'gesture');

                    // Restore cards
                    document.querySelectorAll('.card').forEach(card => {
                        card.style.filter = '';
                        card.style.transform = '';
                        card.style.zIndex = '';
                    });
                    navController.updateView();
                }
            }

            // SINGULARITY MODE - Fist to collapse, open hand to explode
            if (isFist && !gestureDetector.singularityActive) {
                gestureDetector.startSingularity();

                if (gestureDetector.shouldCollapseSingularity()) {
                    gestureDetector.singularityActive = true;
                    gestureDetector.singularityCollapsed = true;
                    updateGestureIndicator('singularity');

                    const palmBase = landmarks[0];
                    const handX = palmBase.x * window.innerWidth;
                    const handY = palmBase.y * window.innerHeight;

                    // Get all card positions
                    const cards = document.querySelectorAll('.card.center, .card.left, .card.right, .card.left-2, .card.right-2');
                    const cardPositions = Array.from(cards).map(card => {
                        const rect = card.getBoundingClientRect();
                        return {
                            x: rect.left + rect.width / 2,
                            y: rect.top + rect.height / 2,
                            color: '#0ff'
                        };
                    });

                    visualFX.startSingularityCollapse(handX, handY, cardPositions);
                    audioManager.playWhoosh(0, 0, 1);
                    addDebugEntry('🌀 SINGULARITY COLLAPSE', 'gesture');

                    // Hide cards
                    cards.forEach(card => {
                        card.style.opacity = '0';
                        card.style.transform = 'scale(0)';
                    });
                }
            } else if (isOpenHand && gestureDetector.singularityCollapsed) {
                // EXPLOSION - redistribute cards in perfect grid
                const gridPositions = [
                    { x: window.innerWidth * 0.3, y: window.innerHeight * 0.4 },
                    { x: window.innerWidth * 0.5, y: window.innerHeight * 0.4 },
                    { x: window.innerWidth * 0.7, y: window.innerHeight * 0.4 },
                    { x: window.innerWidth * 0.3, y: window.innerHeight * 0.6 }
                ];

                visualFX.startSingularityExplosion(gridPositions);
                audioManager.playSuccess();
                addDebugEntry('💥 SINGULARITY EXPLOSION', 'gesture');

                // Restore cards with animation
                setTimeout(() => {
                    const cards = document.querySelectorAll('.card');
                    cards.forEach(card => {
                        card.style.opacity = '';
                        card.style.transform = '';
                    });
                    navController.updateView();
                    gestureDetector.resetSingularity();
                    updateGestureIndicator('navigation');

                    setTimeout(() => {
                        visualFX.stopSingularity();
                    }, 1000);
                }, 500);
            }

            // Normal navigation - NO pinch/fist actions during special modes
            if (!gestureDetector.focusModeActive && !gestureDetector.singularityActive) {
                updateGestureIndicator('navigation');
                const palmBase = landmarks[0];
                const currentPos = { x: palmBase.x, y: palmBase.y };

                // Usa predictive tracking con timestamp
                const timestamp = Date.now();
                const gesture = gridLock.processHandMovement(currentPos, timestamp);

                if (gesture) {
                    if (gesture.type === 'horizontal') {
                        // Calculate card position for spatial audio
                        const cardX = gesture.direction > 0 ? 0.3 : -0.3;
                        const velocity = Math.abs(gesture.direction);

                        // Spatial whoosh sound
                        audioManager.playWhoosh(cardX, 0, velocity);

                        // Akira-style light beam for horizontal navigation
                        lightBeams.createBeam(gesture.direction > 0 ? 'right' : 'left', velocity);

                        navController.navigateCard(gesture.direction);

                        // Track in history HUD
                        const actionType = gesture.direction > 0 ? 'card-right' : 'card-left';
                        navHistory.addAction(actionType, 'gesture');

                        // Track successful navigation for adaptive system
                        const gestureTime = Date.now() - (gestureDetector.lastGestureStartTime || Date.now());
                        adaptiveNav.recordSuccess('swipe', gestureTime, 0.9);

                        addDebugEntry(`↔ Swipe ${gesture.direction > 0 ? 'RIGHT' : 'LEFT'}`, 'gesture');

                    } else if (gesture.type === 'vertical') {
                        // Calculate layer position for spatial audio
                        const layerY = gesture.direction > 0 ? -0.3 : 0.3;
                        const velocity = Math.abs(gesture.direction);

                        // Spatial whoosh sound
                        audioManager.playWhoosh(0, layerY, velocity);

                        // Akira-style vertical light beam for layer navigation
                        lightBeams.createVerticalBeam(gesture.direction > 0 ? 'down' : 'up', velocity);

                        navController.navigateLayer(gesture.direction);

                        // Track in history HUD
                        const actionType = gesture.direction > 0 ? 'layer-down' : 'layer-up';
                        navHistory.addAction(actionType, 'gesture');

                        // Track successful layer navigation
                        const gestureTime = Date.now() - (gestureDetector.lastGestureStartTime || Date.now());
                        adaptiveNav.recordSuccess('vertical', gestureTime, 0.85);

                        addDebugEntry(`↕ Layer ${gesture.direction > 0 ? 'DOWN' : 'UP'}`, 'layer');
                    }
                }

                // Special actions (rare use cases)
                // Fist = Exit fullscreen (direct action, no confirmation)
                if (isFist && navController.fullscreenCard) {
                    navController.executeFullscreen(); // Exit fullscreen
                    addDebugEntry('🔙 Exit fullscreen (fist)', 'gesture');
                }

                const acc = gridLock.getAccumulator();
                const intent = gridLock.getLastIntent();
                document.getElementById('gesture-type').textContent =
                    `X: ${acc.x.toFixed(2)}, Y: ${acc.y.toFixed(2)} | Intent: ${intent.x !== 0 ? (intent.x > 0 ? '→' : '←') : ''}${intent.y !== 0 ? (intent.y > 0 ? '↓' : '↑') : ''}`;
            }
        }

    } else {
        document.getElementById('hand-status').className = 'status-dot inactive';
        document.getElementById('hand-state').textContent = 'Not detected';

        // Update quantum HUD hand status
        const hudHandStatus = document.getElementById('hud-hand-status');
        const hudHandText = document.getElementById('hud-hand-text');
        if (hudHandStatus) {
            hudHandStatus.classList.remove('active');
        }
        if (hudHandText) {
            hudHandText.textContent = 'Searching';
        }

        gridLock.reset();
        thumbsUpStartTime = null;
        indexShakes = [];

        // Deactivate Hand Aura when no hand detected
        visualFX.deactivateHandAura();
    }
});


// Start experience
let cameraStarted = false;

async function startExperience() {
    try {
        // Load configuration first
        // console.log('📦 Loading configuration...');
        await configLoader.load();
        configLoader.validate();
        
        // Apply config values to existing CONFIG object
        applyConfigValues();
        
        // Resume audio
        await audioManager.resume();

        // Request camera permission and start
        const stream = await navigator.mediaDevices.getUserMedia({
            video: {
                width: 640,
                height: 480
            }
        });

        webcam.srcObject = stream;
        await webcam.play();

        // Start MediaPipe camera
        const camera = new Camera(webcam, {
            onFrame: async () => {
                await hands.send({ image: webcam });
            },
            width: 640,
            height: 480
        });

        await camera.start();
        cameraStarted = true;

        // Initialize voice commands
        voiceCommands = new VoiceCommandModule(navController, audioManager, navHistory, gestureLED);
        addDebugEntry('🎤 Voice commands ready (press M to toggle)', 'info');
        
        // Connect voice commands to Interface HUD
        if (voiceCommands && voiceCommands.recognition) {
            voiceCommands.recognition.onstart = () => {
                interfaceHUD.updateVoice(true, 'Listening...');
            };
            voiceCommands.recognition.onend = () => {
                interfaceHUD.updateVoice(false);
            };
            voiceCommands.recognition.onresult = (event) => {
                const transcript = event.results[event.results.length - 1][0].transcript.toLowerCase();
                interfaceHUD.updateVoice(true, transcript);
            };
        }

        // Hide start screen
        document.getElementById('start-screen').classList.add('hidden');

        // Initialize 3D layer positions
        update3DLayerPositions();

        addDebugEntry('🚀 System initialized', 'layer');
        addDebugEntry('📹 Camera started', 'info');

        // console.log('Camera and audio started successfully');

    } catch (error) {
        console.error('Error starting experience:', error);
        addDebugEntry(`❌ Error: ${error.message}`, 'error');
        // Critical: the overlay says camera access is required and offers a reload.
        errorHandler.log('Camera access denied', 'critical', error);
    }
}

// Start button
document.getElementById('start-btn').addEventListener('click', startExperience);

// Help button and modal
const helpBtn = document.getElementById('help-btn');
const helpModal = document.getElementById('help-modal');
const helpClose = document.getElementById('help-close');

if (helpBtn && helpModal && helpClose) {
    helpBtn.addEventListener('click', () => {
        helpModal.classList.add('visible');
        addDebugEntry('📚 Help modal opened', 'info');
    });

    helpClose.addEventListener('click', () => {
        helpModal.classList.remove('visible');
        addDebugEntry('📚 Help modal closed', 'info');
    });

    // Close on escape key
    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && helpModal.classList.contains('visible')) {
            helpModal.classList.remove('visible');
        }
    });

    // Close on overlay click
    helpModal.addEventListener('click', (e) => {
        if (e.target === helpModal) {
            helpModal.classList.remove('visible');
        }
    });
}

// Initial debug entry
addDebugEntry('💫 Aetherium Navigator loaded', 'info');

// console.log('Aetherium Navigator initialized with modular architecture');
