/**
 * THE EMBER PROTOCOL - JavaScript Web Version
 * A Self-Evolving AI Civilization Simulator
 * Ported from Python/Pygame to HTML5 Canvas
 */

// ============================================================================
// CONSTANTS & CONFIGURATION
// ============================================================================

const CONFIG = {
    TILE_SIZE: 16,
    FPS: 60,
    SIMULATION_TICKS_PER_SECOND: 10,

    // World
    INITIAL_VISIBLE_RADIUS: 12,

    // NPC
    INITIAL_NPC_COUNT: 6,
    MAX_NPC_COUNT: 2000,
    NPC_BASE_SPEED: 0.8,
    NPC_VISION_RANGE: 6,
    NPC_INTERACTION_RANGE: 1.5,
    NPC_MAX_AGE: 800,
    NPC_REPRODUCTION_AGE: 100,
    NPC_REPRODUCTION_COOLDOWN: 150,
    NPC_HUNGER_RATE: 0.15,
    NPC_THIRST_RATE: 0.2,
    NPC_WARMTH_DECAY: 0.1,
    NPC_MAX_CARRY: 5,

    // Learning
    LEARNING_RATE: 0.05,
    OBSERVATION_LEARNING_RATE: 0.02,
    MUTATION_RATE: 0.1,
    CURIOSITY_REWARD: 0.3,
    SOCIAL_REWARD: 0.2,
    DISCOVERY_REWARD: 1.0,

    // Resources
    RESOURCE_REGROW_RATE: 0.002,
    TREE_REGROW_CHANCE: 0.001,

    // Light
    BONFIRE_LIGHT_RADIUS: 14,
    TORCH_LIGHT_RADIUS: 6,
    CAMPFIRE_LIGHT_RADIUS: 9,
    LANTERN_LIGHT_RADIUS: 8,

    // Day/Night
    DAY_LENGTH: 200,
    NIGHT_DARKNESS_FACTOR: 0.4
};

// Colors
const COLORS = {
    BLACK: '#000000',
    DARK: '#08080c',
    GRASS: '#227822',
    GRASS_DARK: '#195a19',
    SAND: '#d2b478',
    SAND_DARK: '#aa915f',
    WATER_SHALLOW: '#2850a0',
    WATER_DEEP: '#142864',
    STONE: '#808080',
    DIRT: '#8b5a2b',
    CLAY: '#b4783c',
    SNOW: '#e6e6f0',
    FIRE: '#ffa028',
    FIRE_GLOW: '#ffc850',
    EMBER: '#c83c14',
    WOOD: '#64461e',
    TREE_TRUNK: '#503719',
    TREE_LEAVES: '#146414',
    TREE_LEAVES_ALT: '#1e821e',
    BERRY: '#b41e3c',
    ORE: '#a08c64',
    BUILDING: '#8c6e46',
    BUILDING_STONE: '#96969b'
};

// Enums
const TileType = {
    UNKNOWN: 0, GRASS: 1, SAND: 2, WATER_SHALLOW: 3, WATER_DEEP: 4,
    STONE: 5, DIRT: 6, CLAY: 7, FOREST: 8, SNOW: 9, FERTILE: 10
};

const ResourceType = {
    NONE: 0, WOOD: 1, STONE: 2, FOOD_BERRY: 3, FOOD_FISH: 4, FOOD_MEAT: 5,
    FOOD_GRAIN: 6, WATER: 7, CLAY: 8, FIBER: 9, HIDE: 10, ORE: 11,
    SHARP_STONE: 12, STICK: 13, TORCH: 14, SPEAR: 15, POTTERY: 16, ROPE: 17,
    AXE: 18, BASKET: 19, CLOTH: 20, BRICK: 21, BELLOWS: 22, METAL_INGOT: 23,
    METAL_TOOL: 24, SEED: 25, PLANK: 26, CHARCOAL: 27, LANTERN: 28
};

const ResourceNames = {
    1: 'WOOD', 2: 'STONE', 3: 'BERRY', 4: 'FISH', 5: 'MEAT', 6: 'GRAIN',
    7: 'WATER', 8: 'CLAY', 9: 'FIBER', 10: 'HIDE', 11: 'ORE', 12: 'SHARP_STONE',
    13: 'STICK', 14: 'TORCH', 15: 'SPEAR', 16: 'POTTERY', 17: 'ROPE', 18: 'AXE',
    19: 'BASKET', 20: 'CLOTH', 21: 'BRICK', 22: 'BELLOWS', 23: 'METAL_INGOT',
    24: 'METAL_TOOL', 25: 'SEED', 26: 'PLANK', 27: 'CHARCOAL', 28: 'LANTERN'
};

const ActionType = {
    IDLE: 0, MOVE_RANDOM: 1, MOVE_TO_TARGET: 2, GATHER: 3, EAT: 4, DRINK: 5,
    REST: 6, INTERACT_NPC: 7, BUILD: 8, EXPLORE: 9, CRAFT: 10, FLEE: 11,
    SHARE: 12, TRADE: 13, TEND_FIRE: 14, PLANT: 15, HUNT: 16, TEACH: 17,
    TELL_STORY: 18, CREATE_ART: 19, PERFORM_RITUAL: 20
};

const ActionNames = Object.keys(ActionType);

const NeedType = {
    HUNGER: 0, THIRST: 1, WARMTH: 2, SAFETY: 3, COMPANIONSHIP: 4,
    BELONGING: 5, CURIOSITY: 6, MASTERY: 7, EXPRESSION: 8, PURPOSE: 9
};

const NeedNames = Object.keys(NeedType);

const StructureType = {
    CAMPFIRE: 0, SHELTER: 1, WALL: 2, STORAGE: 3, WORKSHOP: 4,
    FARM_PLOT: 5, WELL: 6, SHRINE: 7, MARKET: 8, MONUMENT: 9,
    HOUSE: 10, WATCHTOWER: 11, BRIDGE: 12
};

const Season = {
    SPRING: 0, SUMMER: 1, AUTUMN: 2, WINTER: 3
};

const SeasonNames = ['SPRING', 'SUMMER', 'AUTUMN', 'WINTER'];

const CommunicationLevel = {
    NONE: 0, EMOTE: 1, SIGNIFIER: 2, COMBINATORIAL: 3, ABSTRACT: 4, NARRATIVE: 5
};

const CommunicationLevelNames = ['NONE', 'EMOTE', 'SIGNIFIER', 'COMBINATORIAL', 'ABSTRACT', 'NARRATIVE'];

// Crafting Recipes
const CRAFTING_RECIPES = {
    '2,2': ResourceType.SHARP_STONE,
    '1,1': ResourceType.STICK,
    '13,12': ResourceType.SPEAR,
    '12,13': ResourceType.SPEAR,
    '12,1': ResourceType.AXE,
    '1,12': ResourceType.AXE,
    '9,9': ResourceType.ROPE,
    '9,13': ResourceType.BASKET,
    '13,9': ResourceType.BASKET,
    '9,17': ResourceType.CLOTH,
    '17,9': ResourceType.CLOTH,
    '10,17': ResourceType.CLOTH,
    '17,10': ResourceType.CLOTH,
    '10,13': ResourceType.BELLOWS,
    '13,10': ResourceType.BELLOWS,
    '1,27': ResourceType.TORCH,
    '27,1': ResourceType.TORCH,
    '13,27': ResourceType.TORCH,
    '27,13': ResourceType.TORCH,
    '23,13': ResourceType.METAL_TOOL,
    '13,23': ResourceType.METAL_TOOL,
    '23,1': ResourceType.LANTERN,
    '1,23': ResourceType.LANTERN,
    '6,6': ResourceType.SEED,
    '8,21': ResourceType.POTTERY,
    '21,8': ResourceType.POTTERY,
    '26,26': ResourceType.BASKET
};

const FIRE_RECIPES = {
    [ResourceType.CLAY]: ResourceType.BRICK,
    [ResourceType.WOOD]: ResourceType.CHARCOAL,
    [ResourceType.ORE]: ResourceType.METAL_INGOT
};

const TILE_RESOURCES = {
    [TileType.FOREST]: [ResourceType.WOOD, ResourceType.STICK, ResourceType.FOOD_BERRY, ResourceType.FIBER],
    [TileType.GRASS]: [ResourceType.FIBER, ResourceType.FOOD_GRAIN, ResourceType.STICK],
    [TileType.STONE]: [ResourceType.STONE, ResourceType.ORE],
    [TileType.SAND]: [ResourceType.CLAY, ResourceType.STONE],
    [TileType.WATER_SHALLOW]: [ResourceType.FOOD_FISH, ResourceType.WATER],
    [TileType.DIRT]: [ResourceType.CLAY, ResourceType.STONE],
    [TileType.CLAY]: [ResourceType.CLAY],
    [TileType.FERTILE]: [ResourceType.FOOD_GRAIN, ResourceType.FIBER, ResourceType.FOOD_BERRY]
};

// ============================================================================
// UTILITY FUNCTIONS
// ============================================================================

class Random {
    constructor(seed) {
        this.seed = seed || Math.floor(Math.random() * 2147483647);
        this.m = 2147483647;
        this.a = 48271;
        this.current = this.seed;
    }

    next() {
        this.current = (this.a * this.current) % this.m;
        return this.current / this.m;
    }

    randInt(min, max) {
        return Math.floor(this.next() * (max - min + 1)) + min;
    }

    choice(arr) {
        return arr[Math.floor(this.next() * arr.length)];
    }

    shuffle(arr) {
        const result = [...arr];
        for (let i = result.length - 1; i > 0; i--) {
            const j = Math.floor(this.next() * (i + 1));
            [result[i], result[j]] = [result[j], result[i]];
        }
        return result;
    }
}

class PerlinNoise {
    constructor(seed) {
        this.rng = new Random(seed);
        this.p = [];
        for (let i = 0; i < 256; i++) this.p[i] = i;
        this.p = this.rng.shuffle(this.p);
        this.p = [...this.p, ...this.p]; // FIX #1: Changed … to ...
    }

    fade(t) {
        return t * t * t * (t * (t * 6 - 15) + 10);
    }

    lerp(a, b, t) {
        return a + t * (b - a);
    }

    grad(hash, x, y) {
        const h = hash & 3;
        if (h === 0) return x + y;
        if (h === 1) return -x + y;
        if (h === 2) return x - y;
        return -x - y;
    }

    noise2d(x, y) {
        const X = Math.floor(x) & 255;
        const Y = Math.floor(y) & 255;
        x -= Math.floor(x);
        y -= Math.floor(y);
        const u = this.fade(x);
        const v = this.fade(y);
        const A = this.p[X] + Y;
        const B = this.p[X + 1] + Y;
        return this.lerp(
            this.lerp(this.grad(this.p[A], x, y), this.grad(this.p[B], x - 1, y), u),
            this.lerp(this.grad(this.p[A + 1], x, y - 1), this.grad(this.p[B + 1], x - 1, y - 1), u),
            v
        );
    }

    octaveNoise(x, y, octaves = 4, persistence = 0.5, lacunarity = 2.0, scale = 0.05) {
        let total = 0;
        let amplitude = 1;
        let frequency = scale;
        let maxVal = 0;
        
        for (let i = 0; i < octaves; i++) {
            total += this.noise2d(x * frequency, y * frequency) * amplitude;
            maxVal += amplitude;
            amplitude *= persistence;
            frequency *= lacunarity;
        }
        
        return total / maxVal;
    }
}

function hsvToRgb(h, s, v) {
    const c = v * s;
    const x = c * (1 - Math.abs(((h * 6) % 2) - 1));
    const m = v - c;
    let r, g, b;

    if (h < 1/6) { r = c; g = x; b = 0; }
    else if (h < 2/6) { r = x; g = c; b = 0; }
    else if (h < 3/6) { r = 0; g = c; b = x; }
    else if (h < 4/6) { r = 0; g = x; b = c; }
    else if (h < 5/6) { r = x; g = 0; b = c; }
    else { r = c; g = 0; b = x; }

    return [
        Math.floor((r + m) * 255),
        Math.floor((g + m) * 255),
        Math.floor((b + m) * 255)
    ];
}

function rgbToHex(r, g, b) {
    return '#' + [r, g, b].map(x => {
        const hex = x.toString(16);
        return hex.length === 1 ? '0' + hex : hex;
    }).join('');
}

// ============================================================================
// NEURAL NETWORK
// ============================================================================

class NeuralNetwork {
    constructor(inputSize, hiddenSize, outputSize) {
        this.inputSize = inputSize;
        this.hiddenSize = hiddenSize;
        this.outputSize = outputSize;

        // Xavier initialization
        this.w1 = this.randomMatrix(inputSize, hiddenSize, Math.sqrt(2.0 / inputSize));
        this.b1 = new Array(hiddenSize).fill(0);
        this.w2 = this.randomMatrix(hiddenSize, hiddenSize, Math.sqrt(2.0 / hiddenSize));
        this.b2 = new Array(hiddenSize).fill(0);
        this.w3 = this.randomMatrix(hiddenSize, outputSize, Math.sqrt(2.0 / hiddenSize));
        this.b3 = new Array(outputSize).fill(0);
    }

    randomMatrix(rows, cols, scale) {
        const matrix = [];
        for (let i = 0; i < rows; i++) {
            matrix[i] = [];
            for (let j = 0; j < cols; j++) {
                matrix[i][j] = (Math.random() * 2 - 1) * scale;
            }
        }
        return matrix;
    }

    forward(x) {
        // Layer 1
        const h1 = new Array(this.hiddenSize);
        for (let i = 0; i < this.hiddenSize; i++) {
            let sum = this.b1[i];
            for (let j = 0; j < this.inputSize; j++) {
                sum += x[j] * this.w1[j][i];
            }
            h1[i] = Math.max(0, sum); // ReLU
        }
        
        // Layer 2
        const h2 = new Array(this.hiddenSize);
        for (let i = 0; i < this.hiddenSize; i++) {
            let sum = this.b2[i];
            for (let j = 0; j < this.hiddenSize; j++) {
                sum += h1[j] * this.w2[j][i];
            }
            h2[i] = Math.max(0, sum); // ReLU
        }
        
        // Output layer
        const output = new Array(this.outputSize);
        for (let i = 0; i < this.outputSize; i++) {
            let sum = this.b3[i];
            for (let j = 0; j < this.hiddenSize; j++) {
                sum += h2[j] * this.w3[j][i];
            }
            output[i] = sum;
        }
        
        // Softmax
        const maxOut = Math.max(...output);
        const expOut = output.map(x => Math.exp(x - maxOut));
        const sumExp = expOut.reduce((a, b) => a + b, 0);
        return expOut.map(x => x / (sumExp + 1e-8));
    }

    mutate(rate = CONFIG.MUTATION_RATE) {
        const mutateArray = (arr, scale = 0.3) => {
            for (let i = 0; i < arr.length; i++) {
                if (Math.random() < rate) {
                    arr[i] += (Math.random() * 2 - 1) * scale;
                }
            }
        };
        
        const mutateMatrix = (mat, scale = 0.3) => {
            for (let i = 0; i < mat.length; i++) {
                mutateArray(mat[i], scale);
            }
        };
        
        mutateMatrix(this.w1);
        mutateArray(this.b1);
        mutateMatrix(this.w2);
        mutateArray(this.b2);
        mutateMatrix(this.w3);
        mutateArray(this.b3);
    }

    crossover(other) {
        const child = new NeuralNetwork(this.inputSize, this.hiddenSize, this.outputSize);
        
        const crossMatrix = (m1, m2) => {
            const result = [];
            for (let i = 0; i < m1.length; i++) {
                result[i] = [];
                for (let j = 0; j < m1[i].length; j++) {
                    result[i][j] = Math.random() > 0.5 ? m1[i][j] : m2[i][j];
                }
            }
            return result;
        };
        
        const crossArray = (a1, a2) => {
            return a1.map((v, i) => Math.random() > 0.5 ? v : a2[i]);
        };
        
        child.w1 = crossMatrix(this.w1, other.w1);
        child.b1 = crossArray(this.b1, other.b1);
        child.w2 = crossMatrix(this.w2, other.w2);
        child.b2 = crossArray(this.b2, other.b2);
        child.w3 = crossMatrix(this.w3, other.w3);
        child.b3 = crossArray(this.b3, other.b3);
        
        child.mutate(CONFIG.MUTATION_RATE);
        return child;
    }

    learnFrom(other, rate = CONFIG.OBSERVATION_LEARNING_RATE) {
        const lerp = (a, b, t) => a + t * (b - a);
        
        const lerpMatrix = (m1, m2) => {
            for (let i = 0; i < m1.length; i++) {
                for (let j = 0; j < m1[i].length; j++) {
                    m1[i][j] = lerp(m1[i][j], m2[i][j], rate);
                }
            }
        };
        
        const lerpArray = (a1, a2) => {
            for (let i = 0; i < a1.length; i++) {
                a1[i] = lerp(a1[i], a2[i], rate);
            }
        };
        
        lerpMatrix(this.w1, other.w1);
        lerpArray(this.b1, other.b1);
        lerpMatrix(this.w2, other.w2);
        lerpArray(this.b2, other.b2);
        lerpMatrix(this.w3, other.w3);
        lerpArray(this.b3, other.b3);
    }
}

// ============================================================================
// MEMORY & LANGUAGE SYSTEMS
// ============================================================================

class MemoryEntry {
    constructor(tick, eventType, location, valence, details = {}) {
        this.tick = tick;
        this.eventType = eventType;
        this.location = location;
        this.valence = valence;
        this.details = details;
        this.strength = 1.0;
    }

    decay(amount = 0.01) {
        this.strength = Math.max(0, this.strength - amount);
    }
}

class NPCMemory {
    constructor() {
        this.shortTerm = [];
        this.longTerm = [];
        this.skills = {};
        this.knownRecipes = new Set();
        this.knownLocations = {};
        this.knownNPCs = {};
        this.stories = [];
    }

    addShortTerm(entry) {
        this.shortTerm.push(entry);
        if (this.shortTerm.length > 20) {
            this.shortTerm.shift();
        }
        
        if (Math.abs(entry.valence) > 0.6 || ['discovery', 'death_witnessed', 'birth', 'attack'].includes(entry.eventType)) {
            this.addLongTerm(entry);
        }
    }

    addLongTerm(entry) {
        if (this.longTerm.length > 100) {
            this.longTerm.sort((a, b) => a.strength - b.strength);
            this.longTerm.shift();
        }
        this.longTerm.push(entry);
    }

    recallLocation(label) {
        return this.knownLocations[label];
    }

    learnSkill(skillName, amount = 0.05) {
        const current = this.skills[skillName] || 0;
        this.skills[skillName] = Math.min(1.0, current + amount);
    }

    getSkill(skillName) {
        return this.skills[skillName] || 0;
    }

    updateRelationship(npcId, delta) {
        const current = this.knownNPCs[npcId] || 0;
        this.knownNPCs[npcId] = Math.max(-1.0, Math.min(1.0, current + delta));
    }

    getRelationship(npcId) {
        return this.knownNPCs[npcId] || 0;
    }

    decayMemories() {
        this.longTerm.forEach(m => m.decay());
        this.longTerm = this.longTerm.filter(m => m.strength > 0.05);
    }
}

class LanguageSystem {
    constructor() {
        this.symbols = ['△', '◇', '○', '□', '☆', '♢', '▽', '◎', '⬡', '⬢'];
        this.nextSymbolIdx = 0;
        this.lexicon = {};
        this.wordAdoption = {};
        this.complexityLevel = CommunicationLevel.NONE;
    }

    getNextSymbol() {
        if (this.nextSymbolIdx < this.symbols.length) {
            return this.symbols[this.nextSymbolIdx++];
        }
        const s1 = this.symbols[Math.floor(Math.random() * Math.min(this.nextSymbolIdx, this.symbols.length))];
        const s2 = this.symbols[Math.floor(Math.random() * Math.min(this.nextSymbolIdx, this.symbols.length))];
        return s1 + s2;
    }

    coinWord(concept) {
        if (!this.lexicon[concept]) {
            this.lexicon[concept] = this.getNextSymbol();
            this.wordAdoption[concept] = 1;
        }
        return this.lexicon[concept];
    }

    adoptWord(concept) {
        if (this.wordAdoption[concept]) {
            this.wordAdoption[concept]++;
        }
    }

    updateComplexity(totalNPCs) {
        const wordCount = Object.keys(this.lexicon).length;
        
        if (wordCount === 0) this.complexityLevel = CommunicationLevel.NONE;
        else if (wordCount < 5) this.complexityLevel = CommunicationLevel.EMOTE;
        else if (wordCount < 15) this.complexityLevel = CommunicationLevel.SIGNIFIER;
        else if (wordCount < 40) this.complexityLevel = CommunicationLevel.COMBINATORIAL;
        else if (wordCount < 80) this.complexityLevel = CommunicationLevel.ABSTRACT;
        else this.complexityLevel = CommunicationLevel.NARRATIVE;
    }
}

// ============================================================================
// WORLD DATA STRUCTURES
// ============================================================================

class Tile {
    constructor() {
        this.tileType = TileType.UNKNOWN;
        this.resource = ResourceType.NONE;
        this.resourceAmount = 0;
        this.lightLevel = 0;
        this.explored = false;
        this.moisture = 0;
        this.fertility = 0;
        this.structure = null;
        this.itemsOnGround = [];
    }
}

class Structure {
    constructor(type, x, y, builderId = -1, factionId = -1) {
        this.type = type;
        this.x = x;
        this.y = y;
        this.health = 100;
        this.builderId = builderId;
        this.factionId = factionId;
        this.fuel = 0;
        this.storage = [];
        this.age = 0;
        this.level = 1;
    }

    get lightRadius() {
        if (this.type === StructureType.CAMPFIRE && this.fuel > 0) {
            return CONFIG.CAMPFIRE_LIGHT_RADIUS;
        }
        return 0;
    }

    get isActive() {
        if (this.type === StructureType.CAMPFIRE) {
            return this.fuel > 0;
        }
        return this.health > 0;
    }
}

// ============================================================================
// NPC CLASS
// ============================================================================

let nextNPCId = 0;

class NPC {
    constructor(x, y, world, parentA = null, parentB = null) {
        this.id = nextNPCId++;
        this.x = x;
        this.y = y;
        this.world = world;
        this.alive = true;
        this.age = 0;
        this.generation = 0;
        this.deathTick = 0; // FIX #2: Track when NPC died

        // Appearance
        this.color = this.generateColor(parentA, parentB);
        this.size = 1;
        
        // Needs
        this.needs = {
            [NeedType.HUNGER]: 0.3,
            [NeedType.THIRST]: 0.3,
            [NeedType.WARMTH]: 0.0,
            [NeedType.SAFETY]: 0.0,
            [NeedType.COMPANIONSHIP]: 0.2,
            [NeedType.BELONGING]: 0.0,
            [NeedType.CURIOSITY]: 0.5,
            [NeedType.MASTERY]: 0.0,
            [NeedType.EXPRESSION]: 0.0,
            [NeedType.PURPOSE]: 0.0
        };
        
        this.unlockedNeeds = new Set([
            NeedType.HUNGER, NeedType.THIRST, NeedType.WARMTH, NeedType.SAFETY
        ]);
        
        // Stats
        this.health = 1.0;
        this.energy = 1.0;
        this.strength = 0.3 + Math.random() * 0.4;
        this.intelligence = 0.3 + Math.random() * 0.4;
        this.sociability = 0.3 + Math.random() * 0.4;
        this.creativity = 0.2 + Math.random() * 0.3;
        this.bravery = 0.2 + Math.random() * 0.4;
        
        // Inventory
        this.inventory = {};
        this.totalItems = 0;
        
        // State
        this.currentAction = ActionType.IDLE;
        this.actionTarget = null;
        this.actionTimer = 0;
        this.moveTarget = null;
        this.reproductionCooldown = 0;
        this.factionId = -1;
        this.homeLocation = {x, y};
        this.isLeader = false;
        
        // FIX #6: Add stuck detection counter
        this.stuckCounter = 0;
        this.lastX = x;
        this.lastY = y;
        
        // FIX #12: Prevent twin reproductions
        this.reproductionPartnerThisTick = null;
        
        // Memory
        this.memory = new NPCMemory();
        
        // Brain
        this.inputSize = 28;
        this.outputSize = 21;
        
        if (parentA && parentB && parentA.brain && parentB.brain) {
            this.brain = parentA.brain.crossover(parentB.brain);
            this.generation = Math.max(parentA.generation, parentB.generation) + 1;
            
            // Inherit knowledge
            parentA.memory.knownRecipes.forEach(r => {
                if (Math.random() < 0.7) this.memory.knownRecipes.add(r);
            });
            parentB.memory.knownRecipes.forEach(r => {
                if (Math.random() < 0.7) this.memory.knownRecipes.add(r);
            });
            
            Object.entries(parentA.memory.skills).forEach(([skill, level]) => {
                this.memory.skills[skill] = level * 0.3 * Math.random();
            });
            Object.entries(parentB.memory.skills).forEach(([skill, level]) => {
                const current = this.memory.skills[skill] || 0;
                this.memory.skills[skill] = Math.max(current, level * 0.3 * Math.random());
            });
        } else {
            this.brain = new NeuralNetwork(this.inputSize, 32, this.outputSize);
        }
        
        // Communication
        this.knownWords = {};
        this.speechBubble = null;
        this.speechTimer = 0;
        
        // Visual
        this.animFrame = Math.floor(Math.random() * 4);
        this.facing = {dx: 0, dy: 1};
        this.lastReward = 0;
    }

    generateColor(parentA, parentB) {
        if (parentA && parentB) {
            const r = Math.floor((parentA.color.r + parentB.color.r) / 2 + (Math.random() * 40 - 20));
            const g = Math.floor((parentA.color.g + parentB.color.g) / 2 + (Math.random() * 40 - 20));
            const b = Math.floor((parentA.color.b + parentB.color.b) / 2 + (Math.random() * 40 - 20));
            return {
                r: Math.max(40, Math.min(255, r)),
                g: Math.max(40, Math.min(255, g)),
                b: Math.max(40, Math.min(255, b))
            };
        }
        
        const hue = 0.05 + Math.random() * 0.07;
        const sat = 0.3 + Math.random() * 0.4;
        const val = 0.5 + Math.random() * 0.4;
        const [r, g, b] = hsvToRgb(hue, sat, val);
        return {r, g, b};
    }

    get tileX() { return Math.floor(this.x); }
    get tileY() { return Math.floor(this.y); }

    hasItem(resourceType) {
        return (this.inventory[resourceType] || 0) > 0;
    }

    addItem(resourceType, amount = 1) {
        if (this.totalItems + amount > CONFIG.NPC_MAX_CARRY) return false;
        this.inventory[resourceType] = (this.inventory[resourceType] || 0) + amount;
        this.totalItems += amount;
        return true;
    }

    removeItem(resourceType, amount = 1) {
        if ((this.inventory[resourceType] || 0) >= amount) {
            this.inventory[resourceType] -= amount;
            this.totalItems -= amount;
            if (this.inventory[resourceType] <= 0) {
                delete this.inventory[resourceType];
            }
            return true;
        }
        return false;
    }

    getStateVector() {
        const state = [];
        
        // Needs (10 values)
        for (let needType of Object.values(NeedType)) {
            if (typeof needType === 'number') {
                state.push(this.unlockedNeeds.has(needType) ? this.needs[needType] : 0);
            }
        }
        
        // Surrounding tiles (8 directions)
        const dirs = [[-1,-1], [0,-1], [1,-1], [-1,0], [1,0], [-1,1], [0,1], [1,1]];
        for (let [dx, dy] of dirs) {
            const tile = this.world.getTile(this.tileX + dx, this.tileY + dy);
            if (tile && tile.tileType !== TileType.UNKNOWN) {
                const walkable = ![TileType.WATER_DEEP, TileType.UNKNOWN].includes(tile.tileType) ? 1 : 0;
                const hasRes = (tile.resource !== ResourceType.NONE && tile.resourceAmount > 0) ? 1 : 0;
                state.push((walkable + hasRes + tile.lightLevel) / 3.0);
            } else {
                state.push(0);
            }
        }
        
        // Self stats (5 values)
        state.push(this.health);
        state.push(this.energy);
        state.push(this.totalItems / CONFIG.NPC_MAX_CARRY);
        state.push(Math.min(1.0, this.age / CONFIG.NPC_MAX_AGE));
        state.push(this.memory.knownRecipes.size / Math.max(1, Object.keys(CRAFTING_RECIPES).length));
        
        // Context (5 values)
        const nearbyNPCs = this.world.getNearbyNPCs(this.x, this.y, CONFIG.NPC_VISION_RANGE, this);
        state.push(Math.min(1.0, nearbyNPCs.length / 10.0));
        
        const nearestFire = this.world.getNearestFire(this.x, this.y);
        if (nearestFire) {
            const dist = Math.sqrt((nearestFire.x - this.x) ** 2 + (nearestFire.y - this.y) ** 2);
            state.push(Math.max(0, 1.0 - dist / 20.0));
        } else {
            state.push(0);
        }
        
        state.push(this.world.getDayPhase());
        
        const currentTile = this.world.getTile(this.tileX, this.tileY);
        state.push(currentTile ? currentTile.lightLevel : 0);
        
        state.push(this.world.season / 3.0);
        
        return state;
    }

    decideAction() {
        const state = this.getStateVector();
        const actionProbs = this.brain.forward(state);
        
        // Mask impossible actions
        const mask = this.getActionMask();
        const maskedProbs = actionProbs.map((p, i) => p * mask[i]);
        const total = maskedProbs.reduce((a, b) => a + b, 0);
        
        if (total < 1e-8) {
            this.currentAction = Math.random() < 0.5 ? ActionType.IDLE : ActionType.MOVE_RANDOM;
            return;
        }
        
        const normalized = maskedProbs.map(p => p / total);
        
        // Sample action
        const rand = Math.random();
        let cumsum = 0;
        for (let i = 0; i < normalized.length; i++) {
            cumsum += normalized[i];
            if (rand <= cumsum) {
                this.currentAction = i;
                this.lastState = state;
                this.lastActionIdx = i;
                return;
            }
        }
        
        this.currentAction = ActionType.IDLE;
    }

    getActionMask() {
        const mask = new Array(this.outputSize).fill(0);
        mask[ActionType.IDLE] = 1;
        mask[ActionType.MOVE_RANDOM] = 1;
        mask[ActionType.MOVE_TO_TARGET] = 1;
        
        const tile = this.world.getTile(this.tileX, this.tileY);
        if (tile && tile.resource !== ResourceType.NONE && tile.resourceAmount > 0 && this.totalItems < CONFIG.NPC_MAX_CARRY) {
            mask[ActionType.GATHER] = 1;
        }
        
        if ([ResourceType.FOOD_BERRY, ResourceType.FOOD_FISH, ResourceType.FOOD_MEAT, ResourceType.FOOD_GRAIN].some(f => this.hasItem(f))) {
            mask[ActionType.EAT] = 1;
        }
        
        if (this.hasItem(ResourceType.WATER) || (tile && tile.tileType === TileType.WATER_SHALLOW)) {
            mask[ActionType.DRINK] = 1;
        }
        
        mask[ActionType.REST] = 1;
        
        const nearby = this.world.getNearbyNPCs(this.x, this.y, CONFIG.NPC_INTERACTION_RANGE * 2, this);
        if (nearby.length > 0) {
            mask[ActionType.INTERACT_NPC] = 1;
            mask[ActionType.SHARE] = this.totalItems > 0 ? 1 : 0;
            mask[ActionType.TRADE] = this.totalItems > 0 ? 1 : 0;
            mask[ActionType.TEACH] = this.memory.knownRecipes.size > 0 ? 1 : 0;
            mask[ActionType.TELL_STORY] = this.memory.longTerm.length > 3 ? 1 : 0;
        }
        
        if (this.hasItem(ResourceType.WOOD) || this.hasItem(ResourceType.STONE) || this.hasItem(ResourceType.BRICK)) {
            mask[ActionType.BUILD] = 1;
        }
        
        mask[ActionType.EXPLORE] = 1;
        
        if (this.totalItems >= 2) {
            mask[ActionType.CRAFT] = 1;
        }
        
        // Check for nearby campfire for TEND_FIRE
        for (let dx = -2; dx <= 2; dx++) {
            for (let dy = -2; dy <= 2; dy++) {
                const t = this.world.getTile(this.tileX + dx, this.tileY + dy);
                if (t && t.structure && t.structure.type === StructureType.CAMPFIRE) {
                    mask[ActionType.TEND_FIRE] = this.hasItem(ResourceType.WOOD) ? 1 : 0;
                }
            }
        }
        
        if (this.health < 0.3 || this.needs[NeedType.SAFETY] > 0.7) {
            mask[ActionType.FLEE] = 1;
        }
        
        if (this.hasItem(ResourceType.SEED) && tile && [TileType.GRASS, TileType.FERTILE, TileType.DIRT].includes(tile.tileType)) {
            mask[ActionType.PLANT] = 1;
        }
        
        if (this.hasItem(ResourceType.SPEAR) || this.hasItem(ResourceType.METAL_TOOL)) {
            mask[ActionType.HUNT] = 1;
        }
        
        if (this.unlockedNeeds.has(NeedType.EXPRESSION)) {
            mask[ActionType.CREATE_ART] = 1;
        }
        
        if (this.unlockedNeeds.has(NeedType.PURPOSE)) {
            mask[ActionType.PERFORM_RITUAL] = 1;
        }
        
        return mask;
    }

    executeAction() {
        let reward = 0;
        
        switch(this.currentAction) {
            case ActionType.IDLE:
                reward = -0.01;
                this.energy = Math.min(1.0, this.energy + 0.02);
                break;
            case ActionType.MOVE_RANDOM:
                reward = this.doMoveRandom();
                break;
            case ActionType.MOVE_TO_TARGET:
                reward = this.doMoveToTarget();
                break;
            case ActionType.GATHER:
                reward = this.doGather();
                break;
            case ActionType.EAT:
                reward = this.doEat();
                break;
            case ActionType.DRINK:
                reward = this.doDrink();
                break;
            case ActionType.REST:
                reward = this.doRest();
                break;
            case ActionType.INTERACT_NPC:
                reward = this.doInteract();
                break;
            case ActionType.BUILD:
                reward = this.doBuild();
                break;
            case ActionType.EXPLORE:
                reward = this.doExplore();
                break;
            case ActionType.CRAFT:
                reward = this.doCraft();
                break;
            case ActionType.FLEE:
                reward = this.doFlee();
                break;
            case ActionType.SHARE:
                reward = this.doShare();
                break;
            case ActionType.TRADE:
                reward = this.doTrade();
                break;
            case ActionType.TEND_FIRE:
                reward = this.doTendFire();
                break;
            case ActionType.PLANT:
                reward = this.doPlant();
                break;
            case ActionType.HUNT:
                reward = this.doHunt();
                break;
            case ActionType.TEACH:
                reward = this.doTeach();
                break;
            case ActionType.TELL_STORY:
                reward = this.doTellStory();
                break;
            case ActionType.CREATE_ART:
                reward = this.doCreateArt();
                break;
            case ActionType.PERFORM_RITUAL:
                reward = this.doPerformRitual();
                break;
        }
        
        this.lastReward = reward;
        return reward;
    }

    tryMove(dx, dy) {
        const newX = this.x + dx * CONFIG.NPC_BASE_SPEED;
        const newY = this.y + dy * CONFIG.NPC_BASE_SPEED;
        const tile = this.world.getTile(Math.floor(newX), Math.floor(newY));
        
        if (tile && ![TileType.WATER_DEEP, TileType.UNKNOWN].includes(tile.tileType)) {
            this.x = newX;
            this.y = newY;
            if (dx !== 0 || dy !== 0) {
                this.facing = {dx: Math.sign(dx), dy: Math.sign(dy)};
            }
            
            // FIX #8: Reduce movement speed when energy depleted
            if (this.energy <= 0) {
                this.energy -= 0.005; // Extra drain
            } else {
                this.energy -= 0.01;
            }
            return true;
        }
        return false;
    }

    doMoveRandom() {
        const dx = Math.random() * 2 - 1;
        const dy = Math.random() * 2 - 1;
        const mag = Math.sqrt(dx * dx + dy * dy) + 0.001;
        return this.tryMove(dx / mag, dy / mag) ? 0 : -0.05;
    }

    doMoveToTarget() {
        let target = null;
        let bestPriority = -999;
        
        if (this.needs[NeedType.HUNGER] > 0.5) {
            const loc = this.memory.recallLocation('food');
            if (loc) {
                target = loc;
                bestPriority = this.needs[NeedType.HUNGER];
            }
        }
        
        if (this.needs[NeedType.THIRST] > 0.5) {
            const loc = this.memory.recallLocation('water');
            if (loc && this.needs[NeedType.THIRST] > bestPriority) {
                target = loc;
                bestPriority = this.needs[NeedType.THIRST];
            }
        }
        
        if (this.needs[NeedType.WARMTH] > 0.5) {
            const fire = this.world.getNearestFire(this.x, this.y);
            if (fire && this.needs[NeedType.WARMTH] > bestPriority) {
                target = fire;
                bestPriority = this.needs[NeedType.WARMTH];
            }
        }
        
        if (!target) {
            target = this.homeLocation;
        }
        
        if (target) {
            const dx = target.x - this.x;
            const dy = target.y - this.y;
            const dist = Math.sqrt(dx * dx + dy * dy) + 0.001;
            if (dist > 0.5) {
                return this.tryMove(dx / dist, dy / dist) ? 0.02 : -0.02;
            }
        }
        return -0.02;
    }

    doGather() {
        const tile = this.world.getTile(this.tileX, this.tileY);
        if (!tile) return -0.1;
        
        // FIX #9: First try to pick up items from ground
        if (tile.itemsOnGround && tile.itemsOnGround.length > 0) {
            const item = tile.itemsOnGround[0];
            if (this.addItem(item)) {
                tile.itemsOnGround.shift();
                this.memory.learnSkill('gathering', 0.01);
                return 0.2;
            }
        }
        
        // Then gather resources from tile
        if (tile.resource !== ResourceType.NONE && tile.resourceAmount > 0) {
            const resource = tile.resource;
            if (this.addItem(resource)) {
                tile.resourceAmount -= 1;
                if (tile.resourceAmount <= 0) {
                    tile.resource = ResourceType.NONE;
                    tile.resourceAmount = 0;
                }
                
                this.memory.learnSkill('gathering', 0.02);
                this.memory.knownLocations[ResourceNames[resource]] = {x: this.tileX, y: this.tileY};
                
                if ([ResourceType.FOOD_BERRY, ResourceType.FOOD_FISH, ResourceType.FOOD_MEAT, ResourceType.FOOD_GRAIN].includes(resource)) {
                    this.memory.knownLocations['food'] = {x: this.tileX, y: this.tileY};
                } else if (resource === ResourceType.WATER) {
                    this.memory.knownLocations['water'] = {x: this.tileX, y: this.tileY};
                }
                
                return 0.3;
            }
        }
        return -0.1;
    }

    doEat() {
        const foods = [ResourceType.FOOD_MEAT, ResourceType.FOOD_FISH, ResourceType.FOOD_GRAIN, ResourceType.FOOD_BERRY];
        const nutrition = {
            [ResourceType.FOOD_MEAT]: 0.5,
            [ResourceType.FOOD_FISH]: 0.4,
            [ResourceType.FOOD_GRAIN]: 0.35,
            [ResourceType.FOOD_BERRY]: 0.25
        };
        
        for (let food of foods) {
            if (this.removeItem(food)) {
                this.needs[NeedType.HUNGER] = Math.max(0, this.needs[NeedType.HUNGER] - (nutrition[food] || 0.3));
                return 0.4;
            }
        }
        return -0.1;
    }

    doDrink() {
        const tile = this.world.getTile(this.tileX, this.tileY);
        if (tile && tile.tileType === TileType.WATER_SHALLOW) {
            this.needs[NeedType.THIRST] = Math.max(0, this.needs[NeedType.THIRST] - 0.6);
            this.memory.knownLocations['water'] = {x: this.tileX, y: this.tileY};
            return 0.4;
        } else if (this.removeItem(ResourceType.WATER)) {
            this.needs[NeedType.THIRST] = Math.max(0, this.needs[NeedType.THIRST] - 0.5);
            return 0.35;
        }
        return -0.1;
    }

    doRest() {
        this.energy = Math.min(1.0, this.energy + 0.1);
        this.health = Math.min(1.0, this.health + 0.02);
        return this.energy < 0.5 ? 0.05 : -0.02;
    }

    doInteract() {
        const nearby = this.world.getNearbyNPCs(this.x, this.y, CONFIG.NPC_INTERACTION_RANGE * 2, this);
        if (nearby.length === 0) return -0.05;
        
        const other = nearby[Math.floor(Math.random() * nearby.length)];
        this.memory.updateRelationship(other.id, 0.05);
        other.memory.updateRelationship(this.id, 0.05);
        this.needs[NeedType.COMPANIONSHIP] = Math.max(0, this.needs[NeedType.COMPANIONSHIP] - 0.15);
        other.needs[NeedType.COMPANIONSHIP] = Math.max(0, other.needs[NeedType.COMPANIONSHIP] - 0.1);
        
        // Observational learning
        if (Math.random() < 0.3 * this.intelligence) {
            this.brain.learnFrom(other.brain, CONFIG.OBSERVATION_LEARNING_RATE);
        }
        
        // Language exchange
        for (let [concept, symbol] of Object.entries(other.knownWords)) {
            if (!this.knownWords[concept] && Math.random() < 0.2) {
                this.knownWords[concept] = symbol;
                this.world.language.adoptWord(concept);
            }
        }
        
        // Knowledge sharing
        other.memory.knownRecipes.forEach(recipe => {
            if (!this.memory.knownRecipes.has(recipe) && Math.random() < 0.15 * this.intelligence) {
                this.memory.knownRecipes.add(recipe);
            }
        });
        
        // Reproduction check
        if (this.age > CONFIG.NPC_REPRODUCTION_AGE && other.age > CONFIG.NPC_REPRODUCTION_AGE &&
            this.reproductionCooldown <= 0 && other.reproductionCooldown <= 0 &&
            this.memory.getRelationship(other.id) > 0.3 &&
            this.needs[NeedType.HUNGER] < 0.6 &&
            this.world.npcs.length < CONFIG.MAX_NPC_COUNT) {
            if (Math.random() < 0.05) {
                this.reproduce(other);
            }
        }
        
        // Speech bubble
        if (Object.keys(this.knownWords).length > 0) {
            const concepts = Object.keys(this.knownWords);
            this.speechBubble = this.knownWords[concepts[Math.floor(Math.random() * concepts.length)]];
            this.speechTimer = 30;
        }
        
        return 0.2;
    }

    reproduce(partner) {
        // FIX #12: Check if either already reproduced this tick
        if (this.reproductionPartnerThisTick || partner.reproductionPartnerThisTick) {
            return;
        }
        
        for (let dx = -2; dx <= 2; dx++) {
            for (let dy = -2; dy <= 2; dy++) {
                const tx = this.tileX + dx;
                const ty = this.tileY + dy;
                const tile = this.world.getTile(tx, ty);
                if (tile && ![TileType.WATER_DEEP, TileType.UNKNOWN, TileType.WATER_SHALLOW].includes(tile.tileType)) {
                    const child = new NPC(tx + 0.5, ty + 0.5, this.world, this, partner);
                    child.homeLocation = this.homeLocation;
                    child.factionId = this.factionId;
                    this.world.npcs.push(child);
                    this.reproductionCooldown = CONFIG.NPC_REPRODUCTION_COOLDOWN;
                    partner.reproductionCooldown = CONFIG.NPC_REPRODUCTION_COOLDOWN;
                    
                    // FIX #12: Mark both as having reproduced this tick
                    this.reproductionPartnerThisTick = partner.id;
                    partner.reproductionPartnerThisTick = this.id;
                    
                    this.world.logEvent(`Birth! Gen ${child.generation} NPC#${child.id} born to #${this.id} & #${partner.id}`);
                    return;
                }
            }
        }
    }

    doBuild() {
        let tile = this.world.getTile(this.tileX, this.tileY);
        if (!tile || tile.structure) {
            const dirs = [[0,1], [1,0], [0,-1], [-1,0]];
            for (let [dx, dy] of dirs) {
                const t = this.world.getTile(this.tileX + dx, this.tileY + dy);
                if (t && !t.structure && ![TileType.WATER_DEEP, TileType.WATER_SHALLOW, TileType.UNKNOWN].includes(t.tileType)) {
                    tile = t;
                    break;
                }
            }
            if (!tile || tile.structure) return -0.1;
        }
        
        if (this.hasItem(ResourceType.WOOD) && this.needs[NeedType.WARMTH] > 0.3) {
            this.removeItem(ResourceType.WOOD);
            tile.structure = new Structure(StructureType.CAMPFIRE, this.tileX, this.tileY, this.id, this.factionId);
            tile.structure.fuel = 50;
            this.memory.learnSkill('building', 0.05);
            this.world.logEvent(`NPC#${this.id} built a campfire!`);
            return 0.5;
        } else if (this.hasItem(ResourceType.WOOD) && this.hasItem(ResourceType.STICK)) {
            this.removeItem(ResourceType.WOOD);
            this.removeItem(ResourceType.STICK);
            tile.structure = new Structure(StructureType.SHELTER, this.tileX, this.tileY, this.id, this.factionId);
            this.memory.learnSkill('building', 0.08);
            this.homeLocation = {x: this.tileX, y: this.tileY};
            this.world.logEvent(`NPC#${this.id} built a shelter!`);
            return 0.6;
        } else if (this.hasItem(ResourceType.STONE) || this.hasItem(ResourceType.BRICK)) {
            const mat = this.hasItem(ResourceType.BRICK) ? ResourceType.BRICK : ResourceType.STONE;
            this.removeItem(mat);
            tile.structure = new Structure(StructureType.WALL, this.tileX, this.tileY, this.id, this.factionId);
            tile.structure.health = 200;
            this.memory.learnSkill('building', 0.04);
            return 0.3;
        } else if (this.hasItem(ResourceType.WOOD)) {
            this.removeItem(ResourceType.WOOD);
            tile.structure = new Structure(StructureType.STORAGE, this.tileX, this.tileY, this.id, this.factionId);
            this.memory.learnSkill('building', 0.05);
            this.world.logEvent(`NPC#${this.id} built storage!`);
            return 0.4;
        }
        
        return -0.05;
    }

    doExplore() {
        let bestDir = null;
        let bestScore = -999;
        
        const dirs = [[1,0], [-1,0], [0,1], [0,-1], [1,1], [-1,-1], [1,-1], [-1,1]];
        for (let [dx, dy] of dirs) {
            const tx = this.tileX + dx * 3;
            const ty = this.tileY + dy * 3;
            const tile = this.world.getTile(tx, ty);
            let score = 0;
            
            if (!tile || !tile.explored) {
                score = 2.0;
            } else if (tile.resource !== ResourceType.NONE && tile.resourceAmount > 0) {
                score = 1.0;
            } else {
                score = -0.5;
            }
            
            const midTile = this.world.getTile(this.tileX + dx, this.tileY + dy);
            if (midTile && [TileType.WATER_DEEP, TileType.UNKNOWN].includes(midTile.tileType)) {
                score -= 5;
            }
            
            if (score > bestScore) {
                bestScore = score;
                bestDir = {dx, dy};
            }
        }
        
        if (bestDir) {
            const moved = this.tryMove(bestDir.dx, bestDir.dy);
            if (moved) {
                const tile = this.world.getTile(this.tileX, this.tileY);
                if (tile && !tile.explored) {
                    tile.explored = true;
                    this.needs[NeedType.CURIOSITY] = Math.max(0, this.needs[NeedType.CURIOSITY] - 0.2);
                    this.memory.addShortTerm(new MemoryEntry(this.world.tick, 'exploration', {x: this.x, y: this.y}, 0.4));
                    return CONFIG.CURIOSITY_REWARD;
                }
                return 0.05;
            }
        }
        return -0.05;
    }

    doCraft() {
        if (this.totalItems < 2) return -0.1;
        
        const items = Object.keys(this.inventory).map(k => parseInt(k));
        let key = null;
        
        // Try known recipes first
        for (let recipe of this.memory.knownRecipes) {
            const [r1, r2] = recipe.split(',').map(x => parseInt(x));
            if (this.hasItem(r1) && this.hasItem(r2)) {
                key = recipe;
                break;
            }
        }
        
        // Try random combination
        if (!key && items.length >= 2) {
            const r1 = items[Math.floor(Math.random() * items.length)];
            const r2 = items[Math.floor(Math.random() * items.length)];
            if (r1 !== r2 || this.inventory[r1] >= 2) {
                key = `${r1},${r2}`;
            }
        }
        
        if (!key) return -0.05;
        
        // Check fire recipes
        let nearFire = false;
        for (let dx = -2; dx <= 2; dx++) {
            for (let dy = -2; dy <= 2; dy++) {
                const t = this.world.getTile(this.tileX + dx, this.tileY + dy);
                if (t && t.structure && t.structure.type === StructureType.CAMPFIRE && t.structure.fuel > 0) {
                    nearFire = true;
                    break;
                }
            }
            if (nearFire) break;
        }
        
        if (nearFire) {
            for (let itemType of items) {
                if (FIRE_RECIPES[itemType] && FIRE_RECIPES[itemType] !== itemType) {
                    const result = FIRE_RECIPES[itemType];
                    this.removeItem(itemType);
                    this.addItem(result);
                    this.memory.knownRecipes.add(`${itemType},${itemType}`);
                    this.memory.learnSkill('crafting', 0.1);
                    this.world.logEvent(`NPC#${this.id} discovered fire crafting!`);
                    return CONFIG.DISCOVERY_REWARD;
                }
            }
        }
        
        // Regular crafting
        let result = CRAFTING_RECIPES[key];
        if (!result) {
            const [r1, r2] = key.split(',').map(x => parseInt(x));
            result = CRAFTING_RECIPES[`${r2},${r1}`];
            if (result) key = `${r2},${r1}`;
        }
        
        if (result) {
            const [r1, r2] = key.split(',').map(x => parseInt(x));
            if (this.removeItem(r1) && this.removeItem(r2)) {
                this.addItem(result);
                this.memory.knownRecipes.add(key);
                this.memory.learnSkill('crafting', 0.08);
                
                const concept = ResourceNames[result];
                if (concept && !this.knownWords[concept]) {
                    this.knownWords[concept] = this.world.language.coinWord(concept);
                }
                
                this.world.logEvent(`NPC#${this.id} crafted ${ResourceNames[result]}!`);
                return CONFIG.DISCOVERY_REWARD;
            }
            return -0.1;
        }
        
        this.memory.learnSkill('crafting', 0.01);
        return -0.05;
    }

    doFlee() {
        const nearby = this.world.getNearbyNPCs(this.x, this.y, CONFIG.NPC_VISION_RANGE, this);
        const threats = nearby.filter(n => this.memory.getRelationship(n.id) < -0.3);
        
        if (threats.length > 0) {
            const avgDx = threats.reduce((sum, t) => sum + (t.x - this.x), 0) / threats.length;
            const avgDy = threats.reduce((sum, t) => sum + (t.y - this.y), 0) / threats.length;
            const dist = Math.sqrt(avgDx * avgDx + avgDy * avgDy) + 0.001;
            this.tryMove(-avgDx / dist, -avgDy / dist);
            return 0.1;
        }
        
        const fire = this.world.getNearestFire(this.x, this.y);
        if (fire) {
            const dx = fire.x - this.x;
            const dy = fire.y - this.y;
            const dist = Math.sqrt(dx * dx + dy * dy) + 0.001;
            this.tryMove(dx / dist, dy / dist);
        }
        return 0;
    }

    doShare() {
        const nearby = this.world.getNearbyNPCs(this.x, this.y, CONFIG.NPC_INTERACTION_RANGE * 2, this);
        if (nearby.length === 0 || this.totalItems <= 0) return -0.05;
        
        const best = nearby.reduce((a, b) => 
            this.memory.getRelationship(a.id) > this.memory.getRelationship(b.id) ? a : b
        );
        
        const items = Object.keys(this.inventory).map(k => parseInt(k));
        if (items.length > 0) {
            const item = items[Math.floor(Math.random() * items.length)];
            if (this.removeItem(item) && best.addItem(item)) {
                this.memory.updateRelationship(best.id, 0.1);
                best.memory.updateRelationship(this.id, 0.15);
                this.needs[NeedType.COMPANIONSHIP] = Math.max(0, this.needs[NeedType.COMPANIONSHIP] - 0.1);
                return CONFIG.SOCIAL_REWARD;
            }
        }
        return -0.05;
    }

    doTrade() {
        const nearby = this.world.getNearbyNPCs(this.x, this.y, CONFIG.NPC_INTERACTION_RANGE * 2, this);
        if (nearby.length === 0 || this.totalItems <= 0) return -0.05;
        
        const other = nearby[Math.floor(Math.random() * nearby.length)];
        if (other.totalItems <= 0) return -0.03;
        
        const myItems = Object.keys(this.inventory).map(k => parseInt(k));
        const theirItems = Object.keys(other.inventory).map(k => parseInt(k));
        
        if (myItems.length > 0 && theirItems.length > 0) {
            const myItem = myItems[Math.floor(Math.random() * myItems.length)];
            const theirItem = theirItems[Math.floor(Math.random() * theirItems.length)];
            
            if (myItem !== theirItem) {
                if (this.removeItem(myItem) && other.removeItem(theirItem)) {
                    this.addItem(theirItem);
                    other.addItem(myItem);
                    this.memory.updateRelationship(other.id, 0.05);
                    other.memory.updateRelationship(this.id, 0.05);
                    this.memory.learnSkill('trading', 0.03);
                    return 0.15;
                }
            }
        }
        return -0.03;
    }

    doTendFire() {
        for (let dx = -2; dx <= 2; dx++) {
            for (let dy = -2; dy <= 2; dy++) {
                const t = this.world.getTile(this.tileX + dx, this.tileY + dy);
                if (t && t.structure && t.structure.type === StructureType.CAMPFIRE) {
                    if (this.removeItem(ResourceType.WOOD)) {
                        t.structure.fuel += 30;
                        this.needs[NeedType.WARMTH] = Math.max(0, this.needs[NeedType.WARMTH] - 0.3);
                        return 0.3;
                    }
                }
            }
        }
        return -0.05;
    }

    doPlant() {
        const tile = this.world.getTile(this.tileX, this.tileY);
        if (tile && this.removeItem(ResourceType.SEED)) {
            tile.tileType = TileType.FERTILE;
            tile.fertility = 1.0;
            tile.resource = ResourceType.FOOD_GRAIN;
            tile.resourceAmount = 0;
            this.memory.learnSkill('farming', 0.1);
            if (!tile.structure) {
                tile.structure = new Structure(StructureType.FARM_PLOT, this.tileX, this.tileY, this.id, this.factionId);
            }
            this.world.logEvent(`NPC#${this.id} planted seeds!`);
            return 0.5;
        }
        return -0.05;
    }

    doHunt() {
        const hasWeapon = this.hasItem(ResourceType.SPEAR) || this.hasItem(ResourceType.METAL_TOOL);
        const skill = this.memory.getSkill('hunting');
        const chance = 0.1 + skill * 0.3 + (hasWeapon ? 0.2 : 0);
        
        this.energy -= 0.1;
        if (Math.random() < chance) {
            this.addItem(ResourceType.FOOD_MEAT);
            if (Math.random() < 0.3) {
                this.addItem(ResourceType.HIDE);
            }
            this.memory.learnSkill('hunting', 0.05);
            this.memory.knownLocations['food'] = {x: this.tileX, y: this.tileY};
            return 0.4;
        }
        return -0.05;
    }

    doTeach() {
        const nearby = this.world.getNearbyNPCs(this.x, this.y, CONFIG.NPC_INTERACTION_RANGE * 2, this);
        if (nearby.length === 0 || this.memory.knownRecipes.size === 0) return -0.05;
        
        const student = nearby[Math.floor(Math.random() * nearby.length)];
        const recipes = Array.from(this.memory.knownRecipes);
        const recipe = recipes[Math.floor(Math.random() * recipes.length)];
        
        if (!student.memory.knownRecipes.has(recipe)) {
            student.memory.knownRecipes.add(recipe);
            student.brain.learnFrom(this.brain, CONFIG.OBSERVATION_LEARNING_RATE * 1.5);
            this.memory.updateRelationship(student.id, 0.08);
            student.memory.updateRelationship(this.id, 0.12);
            this.memory.learnSkill('teaching', 0.05);
            this.needs[NeedType.MASTERY] = Math.max(0, (this.needs[NeedType.MASTERY] || 0) - 0.15);
            
            for (let [concept, symbol] of Object.entries(this.knownWords)) {
                if (!student.knownWords[concept] && Math.random() < 0.4) {
                    student.knownWords[concept] = symbol;
                    this.world.language.adoptWord(concept);
                }
            }
            
            return 0.3;
        }
        return 0;
    }

    doTellStory() {
        const nearby = this.world.getNearbyNPCs(this.x, this.y, CONFIG.NPC_INTERACTION_RANGE * 3, this);
        if (nearby.length === 0 || this.memory.longTerm.length < 3) return -0.05;
        
        const memories = this.memory.longTerm.slice(0, Math.min(3, this.memory.longTerm.length));
        const story = {
            teller: this.id,
            tick: this.world.tick,
            events: memories.map(m => ({type: m.eventType, valence: m.valence}))
        };
        
        nearby.forEach(listener => {
            listener.memory.stories.push(story);
            listener.memory.updateRelationship(this.id, 0.05);
            this.memory.updateRelationship(listener.id, 0.03);
        });
        
        this.speechBubble = '📖';
        this.speechTimer = 40;
        this.needs[NeedType.EXPRESSION] = Math.max(0, (this.needs[NeedType.EXPRESSION] || 0) - 0.2);
        return 0.25;
    }

    doCreateArt() {
        const tile = this.world.getTile(this.tileX, this.tileY);
        if (tile && !tile.structure) {
            tile.structure = new Structure(StructureType.MONUMENT, this.tileX, this.tileY, this.id, this.factionId);
            this.memory.learnSkill('art', 0.1);
            this.needs[NeedType.EXPRESSION] = Math.max(0, (this.needs[NeedType.EXPRESSION] || 0) - 0.3);
            this.world.logEvent(`NPC#${this.id} created art!`);
            return 0.4;
        }
        return -0.05;
    }

    doPerformRitual() {
        const nearby = this.world.getNearbyNPCs(this.x, this.y, CONFIG.NPC_INTERACTION_RANGE * 3, this);
        if (nearby.length === 0) return -0.05;
        
        nearby.forEach(listener => {
            listener.needs[NeedType.PURPOSE] = Math.max(0, (listener.needs[NeedType.PURPOSE] || 0) - 0.1);
            this.memory.updateRelationship(listener.id, 0.05);
            listener.memory.updateRelationship(this.id, 0.05);
        });
        
        this.needs[NeedType.PURPOSE] = Math.max(0, (this.needs[NeedType.PURPOSE] || 0) - 0.25);
        this.speechBubble = '✦';
        this.speechTimer = 50;
        return 0.3;
    }

    update() {
        if (!this.alive) return;
        
        this.age++;
        this.animFrame = (this.animFrame + 1) % 4;
        if (this.reproductionCooldown > 0) {
            this.reproductionCooldown--;
        }
        
        // FIX #12: Clear reproduction flag each tick
        this.reproductionPartnerThisTick = null;
        
        // Update needs
        this.needs[NeedType.HUNGER] = Math.min(1.0, this.needs[NeedType.HUNGER] + CONFIG.NPC_HUNGER_RATE);
        
        // FIX #10: Summer heat increases thirst instead of zero cold
        const seasonThirstMult = {0: 1.0, 1: 1.3, 2: 1.0, 3: 0.8}; // Summer increases thirst
        this.needs[NeedType.THIRST] = Math.min(1.0, this.needs[NeedType.THIRST] + CONFIG.NPC_THIRST_RATE * (seasonThirstMult[this.world.season] || 1.0));
        
        const seasonCold = {0: 0.05, 1: 0, 2: 0.08, 3: 0.15};
        let cold = seasonCold[this.world.season] || 0.05; // FIX #10: Added fallback
        
        const nearestFire = this.world.getNearestFire(this.x, this.y);
        if (nearestFire) {
            const fireDist = Math.sqrt((nearestFire.x - this.x) ** 2 + (nearestFire.y - this.y) ** 2);
            if (fireDist < 3) cold = Math.max(0, cold - 0.12);
            else if (fireDist < 6) cold = Math.max(0, cold - 0.06);
        }
        
        if (this.hasItem(ResourceType.TORCH)) {
            cold = Math.max(0, cold - 0.05);
        }
        
        this.needs[NeedType.WARMTH] = Math.min(1.0, this.needs[NeedType.WARMTH] + cold);
        this.needs[NeedType.COMPANIONSHIP] = Math.min(1.0, this.needs[NeedType.COMPANIONSHIP] + 0.02);
        
        // Unlock higher needs
        const survivalMet = [NeedType.HUNGER, NeedType.THIRST, NeedType.WARMTH].every(n => this.needs[n] < 0.4);
        if (survivalMet && this.age > 50) {
            this.unlockedNeeds.add(NeedType.COMPANIONSHIP);
            this.unlockedNeeds.add(NeedType.BELONGING);
        }
        
        const socialMet = this.needs[NeedType.COMPANIONSHIP] < 0.5;
        if (survivalMet && socialMet && this.age > 100) {
            this.unlockedNeeds.add(NeedType.CURIOSITY);
            this.unlockedNeeds.add(NeedType.MASTERY);
            this.needs[NeedType.CURIOSITY] = Math.min(1.0, this.needs[NeedType.CURIOSITY] + 0.03);
            this.needs[NeedType.MASTERY] = Math.min(1.0, (this.needs[NeedType.MASTERY] || 0) + 0.02);
        }
        
        if (this.unlockedNeeds.has(NeedType.MASTERY) && (this.needs[NeedType.MASTERY] || 0) < 0.5) {
            this.unlockedNeeds.add(NeedType.EXPRESSION);
            this.needs[NeedType.EXPRESSION] = Math.min(1.0, (this.needs[NeedType.EXPRESSION] || 0) + 0.01);
        }
        
        if (this.unlockedNeeds.has(NeedType.EXPRESSION) && this.memory.stories.length > 2) {
            this.unlockedNeeds.add(NeedType.PURPOSE);
            this.needs[NeedType.PURPOSE] = Math.min(1.0, (this.needs[NeedType.PURPOSE] || 0) + 0.01);
        }
        
        // Health effects
        if (this.needs[NeedType.HUNGER] > 0.9) this.health -= 0.05;
        if (this.needs[NeedType.THIRST] > 0.9) this.health -= 0.07;
        if (this.needs[NeedType.WARMTH] > 0.9) this.health -= 0.03;
        if (this.age > CONFIG.NPC_MAX_AGE * 0.8) this.health -= 0.01;
        
        // Death check
        if (this.health <= 0 || this.age > CONFIG.NPC_MAX_AGE) {
            this.die();
            return;
        }
        
        // FIX #8: Force REST when energy depleted
        if (this.energy <= 0) {
            this.currentAction = ActionType.REST;
        } else {
            // Decide and execute action
            this.decideAction();
        }
        const reward = this.executeAction();
        
        // FIX #6: Check if NPC is stuck
        const distMoved = Math.sqrt((this.x - this.lastX) ** 2 + (this.y - this.lastY) ** 2);
        if (distMoved < 0.1 && this.currentAction === ActionType.MOVE_TO_TARGET) {
            this.stuckCounter++;
            if (this.stuckCounter >= 5) {
                this.currentAction = ActionType.MOVE_RANDOM;
                this.moveTarget = null;
                this.stuckCounter = 0;
            }
        } else {
            this.stuckCounter = 0;
        }
        this.lastX = this.x;
        this.lastY = this.y;
        
        // Speech bubble decay
        if (this.speechTimer > 0) {
            this.speechTimer--;
            if (this.speechTimer <= 0) {
                this.speechBubble = null;
            }
        }
        
        // Memory decay
        if (this.age % 50 === 0) {
            this.memory.decayMemories();
        }
    }

    die() {
        this.alive = false;
        this.deathTick = this.world.tick; // FIX #2: Record death tick
        this.world.logEvent(`NPC#${this.id} died at age ${this.age} (Gen ${this.generation})`);
        
        // Drop inventory
        const tile = this.world.getTile(this.tileX, this.tileY);
        if (tile) {
            for (let [item, count] of Object.entries(this.inventory)) {
                for (let i = 0; i < count; i++) {
                    tile.itemsOnGround.push(parseInt(item));
                }
            }
        }
        
        // Nearby NPCs witness death
        const nearby = this.world.getNearbyNPCs(this.x, this.y, CONFIG.NPC_VISION_RANGE);
        nearby.forEach(other => {
            if (other.id !== this.id) {
                other.memory.addShortTerm(new MemoryEntry(
                    this.world.tick, 'death_witnessed', {x: this.x, y: this.y}, -0.7,
                    {deceased_id: this.id}
                ));
                other.needs[NeedType.SAFETY] = Math.min(1.0, other.needs[NeedType.SAFETY] + 0.2);
            }
        });
    }
}

// ============================================================================
// WORLD CLASS
// ============================================================================

class World {
    constructor(seed) {
        this.seed = seed || Math.floor(Math.random() * 2147483647);
        this.rng = new Random(this.seed);
        this.noise = new PerlinNoise(this.seed);
        this.noise2 = new PerlinNoise(this.seed + 1);
        this.noise3 = new PerlinNoise(this.seed + 2);

        this.tick = 0;
        this.tiles = new Map();
        this.npcs = [];
        this.structures = [];
        this.language = new LanguageSystem();
        
        // World state
        this.season = Season.SPRING;
        this.seasonTimer = 0;
        this.dayTime = 0;
        this.totalDeaths = 0;
        this.totalBirths = 0;
        this.maxGeneration = 0;
        this.discoveries = [];
        this.epoch = 0;
        this.epochName = "The Spark";
        
        // Event log
        this.eventLog = [];
        
        // Light sources
        this.lightSources = [];
        
        // FIX #4: Maintain active fires for performance
        this.activeFires = [];
        
        this.initWorld();
    }

    initWorld() {
        const centerX = 0, centerY = 0;
        
        // Generate initial terrain
        for (let x = centerX - CONFIG.INITIAL_VISIBLE_RADIUS - 5; x <= centerX + CONFIG.INITIAL_VISIBLE_RADIUS + 5; x++) {
            for (let y = centerY - CONFIG.INITIAL_VISIBLE_RADIUS - 5; y <= centerY + CONFIG.INITIAL_VISIBLE_RADIUS + 5; y++) {
                this.generateTile(x, y);
            }
        }
        
        // Place bonfire
        const centerTile = this.getTile(centerX, centerY);
        centerTile.tileType = TileType.DIRT;
        centerTile.structure = new Structure(StructureType.CAMPFIRE, centerX, centerY);
        centerTile.structure.fuel = 500;
        centerTile.explored = true;
        
        // Create beach
        for (let x = centerX - 8; x <= centerX + 8; x++) {
            for (let y = centerY + 6; y <= centerY + 11; y++) {
                const tile = this.getTile(x, y);
                if (tile) {
                    const distFromEdge = y - (centerY + 6);
                    if (distFromEdge < 2) {
                        tile.tileType = TileType.SAND;
                    } else if (distFromEdge < 4) {
                        tile.tileType = TileType.WATER_SHALLOW;
                    } else {
                        tile.tileType = TileType.WATER_DEEP;
                    }
                    tile.resource = ResourceType.NONE;
                    tile.resourceAmount = 0;
                }
            }
        }
        
        // Add trees
        for (let x = centerX - 10; x <= centerX + 10; x++) {
            for (let y = centerY - 10; y <= centerY + 6; y++) {
                const tile = this.getTile(x, y);
                if (tile && tile.tileType === TileType.GRASS) {
                    const dist = Math.sqrt((x - centerX) ** 2 + (y - centerY) ** 2);
                    if (dist > 3 && dist < 10 && Math.random() < 0.2) {
                        tile.tileType = TileType.FOREST;
                        tile.resource = ResourceType.WOOD;
                        tile.resourceAmount = this.rng.randInt(2, 5);
                    }
                }
            }
        }
        
        // Mark explored
        for (let x = centerX - CONFIG.INITIAL_VISIBLE_RADIUS; x <= centerX + CONFIG.INITIAL_VISIBLE_RADIUS; x++) {
            for (let y = centerY - CONFIG.INITIAL_VISIBLE_RADIUS; y <= centerY + CONFIG.INITIAL_VISIBLE_RADIUS; y++) {
                const tile = this.getTile(x, y);
                if (tile) {
                    const dist = Math.sqrt((x - centerX) ** 2 + (y - centerY) ** 2);
                    if (dist <= CONFIG.INITIAL_VISIBLE_RADIUS) {
                        tile.explored = true;
                    }
                }
            }
        }
        
        // Add berries
        for (let i = 0; i < 8; i++) {
            const bx = centerX + this.rng.randInt(-8, 8);
            const by = centerY + this.rng.randInt(-8, 5);
            const tile = this.getTile(bx, by);
            if (tile && [TileType.GRASS, TileType.FOREST].includes(tile.tileType)) {
                tile.resource = ResourceType.FOOD_BERRY;
                tile.resourceAmount = this.rng.randInt(3, 6);
            }
        }
        
        // Add stones
        for (let i = 0; i < 5; i++) {
            const sx = centerX + this.rng.randInt(-7, 7);
            const sy = centerY + this.rng.randInt(-7, 5);
            const tile = this.getTile(sx, sy);
            if (tile && tile.tileType === TileType.GRASS) {
                tile.tileType = TileType.STONE;
                tile.resource = ResourceType.STONE;
                tile.resourceAmount = this.rng.randInt(3, 8);
            }
        }
        
        // Water sources
        for (let x = centerX - 8; x <= centerX + 8; x++) {
            for (let y = centerY + 6; y <= centerY + 9; y++) {
                const tile = this.getTile(x, y);
                if (tile && tile.tileType === TileType.WATER_SHALLOW) {
                    tile.resource = ResourceType.WATER;
                    tile.resourceAmount = 99;
                    
                    if (Math.random() < 0.3) {
                        tile.resource = ResourceType.FOOD_FISH;
                        tile.resourceAmount = this.rng.randInt(2, 5);
                    }
                }
            }
        }
        
        // Spawn NPCs
        for (let i = 0; i < CONFIG.INITIAL_NPC_COUNT; i++) {
            const angle = (2 * Math.PI * i) / CONFIG.INITIAL_NPC_COUNT;
            const nx = centerX + Math.cos(angle) * 2.5;
            const ny = centerY + Math.sin(angle) * 2.5;
            const npc = new NPC(nx, ny, this);
            npc.homeLocation = {x: centerX, y: centerY};
            this.npcs.push(npc);
        }
        
        this.logEvent("The Ember Protocol begins. A small group gathers around the bonfire.");
    }

    generateTile(x, y) {
        const key = `${x},${y}`;
        if (this.tiles.has(key)) {
            return this.tiles.get(key);
        }
        
        const tile = new Tile();
        
        const elevation = this.noise.octaveNoise(x, y, 4, 0.5, 2.0, 0.04);
        const moisture = this.noise2.octaveNoise(x, y, 3, 0.5, 2.0, 0.06);
        const detail = this.noise3.octaveNoise(x, y, 2, 0.5, 2.0, 0.1);
        
        tile.moisture = (moisture + 1) / 2;
        
        if (elevation < -0.3) {
            tile.tileType = TileType.WATER_DEEP;
        } else if (elevation < -0.15) {
            tile.tileType = TileType.WATER_SHALLOW;
            if (Math.random() < 0.1) {
                tile.resource = ResourceType.FOOD_FISH;
                tile.resourceAmount = this.rng.randInt(1, 4);
            } else {
                tile.resource = ResourceType.WATER;
                tile.resourceAmount = 99;
            }
        } else if (elevation < -0.05) {
            tile.tileType = TileType.SAND;
            if (Math.random() < 0.1) {
                tile.resource = ResourceType.CLAY;
                tile.resourceAmount = this.rng.randInt(2, 5);
            }
        } else if (elevation < 0.3) {
            if (moisture > 0.2 && detail > 0) {
                tile.tileType = TileType.FOREST;
                const resources = [ResourceType.WOOD, ResourceType.FOOD_BERRY, ResourceType.FIBER, ResourceType.STICK];
                tile.resource = resources[Math.floor(Math.random() * resources.length)];
                tile.resourceAmount = this.rng.randInt(2, 6);
            } else if (moisture > 0) {
                tile.tileType = TileType.GRASS;
                if (Math.random() < 0.15) {
                    const resources = [ResourceType.FIBER, ResourceType.FOOD_GRAIN, ResourceType.FOOD_BERRY];
                    tile.resource = resources[Math.floor(Math.random() * resources.length)];
                    tile.resourceAmount = this.rng.randInt(1, 4);
                }
            } else {
                tile.tileType = TileType.DIRT;
                if (Math.random() < 0.1) {
                    tile.resource = ResourceType.CLAY;
                    tile.resourceAmount = this.rng.randInt(1, 3);
                }
            }
        } else {
            tile.tileType = TileType.STONE;
            if (Math.random() < 0.3) {
                tile.resource = ResourceType.STONE;
                tile.resourceAmount = this.rng.randInt(3, 8);
            } else if (Math.random() < 0.1) {
                tile.resource = ResourceType.ORE;
                tile.resourceAmount = this.rng.randInt(2, 5);
            }
        }
        
        tile.fertility = Math.max(0, (moisture + 1) / 2 * (1 - Math.abs(elevation)));
        
        this.tiles.set(key, tile);
        return tile;
    }

    getTile(x, y) {
        const key = `${x},${y}`;
        if (!this.tiles.has(key)) {
            this.generateTile(x, y);
        }
        return this.tiles.get(key);
    }

    getNearbyNPCs(x, y, radius, exclude = null) {
        return this.npcs.filter(npc => {
            if (!npc.alive) return false;
            if (exclude && npc.id === exclude.id) return false;
            const dist = Math.sqrt((npc.x - x) ** 2 + (npc.y - y) ** 2);
            return dist <= radius;
        });
    }

    getNearestFire(x, y) {
        let nearest = null;
        let nearestDist = Infinity;
        
        // FIX #4: Search only active fires, not all tiles
        for (let fire of this.activeFires) {
            const dist = Math.sqrt((fire.x - x) ** 2 + (fire.y - y) ** 2);
            if (dist < nearestDist) {
                nearestDist = dist;
                nearest = {x: fire.x, y: fire.y};
            }
        }
        
        return nearest;
    }

    getDayPhase() {
        return this.dayTime / CONFIG.DAY_LENGTH;
    }

    get isNight() {
        const phase = this.getDayPhase();
        return phase < 0.25 || phase > 0.75;
    }

    logEvent(message) {
        this.eventLog.push({tick: this.tick, message});
        if (this.eventLog.length > 200) {
            this.eventLog.shift();
        }
    }

    updateLighting() {
        this.lightSources = [];
        
        // Collect fire light sources
        this.tiles.forEach((tile, key) => {
            if (tile.structure && tile.structure.type === StructureType.CAMPFIRE && tile.structure.fuel > 0) {
                this.lightSources.push({
                    x: tile.structure.x + 0.5,
                    y: tile.structure.y + 0.5,
                    radius: CONFIG.CAMPFIRE_LIGHT_RADIUS
                });
            }
        });
        
        // NPC torches
        this.npcs.forEach(npc => {
            if (npc.alive && npc.hasItem(ResourceType.TORCH)) {
                this.lightSources.push({x: npc.x, y: npc.y, radius: CONFIG.TORCH_LIGHT_RADIUS});
            }
            if (npc.alive && npc.hasItem(ResourceType.LANTERN)) {
                this.lightSources.push({x: npc.x, y: npc.y, radius: CONFIG.LANTERN_LIGHT_RADIUS});
            }
        });
        
        // Day/night cycle
        const phase = this.getDayPhase();
        const dayLight = Math.max(0, Math.sin(phase * Math.PI));
        
        // FIX #3: Parse key directly instead of Array.from().find()
        this.tiles.forEach((tile, key) => {
            if (!tile.explored) {
                tile.lightLevel = 0;
                return;
            }
            
            let light = dayLight * 0.6;
            
            const [x, y] = key.split(',').map(Number); // FIX #3: Direct key parsing
            
            this.lightSources.forEach(source => {
                const dist = Math.sqrt((x - source.x) ** 2 + (y - source.y) ** 2);
                if (dist < source.radius) {
                    const intensity = 1.0 - (dist / source.radius);
                    light = Math.max(light, intensity);
                }
            });
            
            tile.lightLevel = Math.min(1.0, light);
        });
    }

    updateEnvironment() {
        // Season
        this.seasonTimer++;
        if (this.seasonTimer >= CONFIG.DAY_LENGTH * 5) {
            this.seasonTimer = 0;
            this.season = (this.season + 1) % 4;
            this.logEvent(`Season changed to ${SeasonNames[this.season]}`);
        }
        
        // Day/night
        this.dayTime = (this.dayTime + 1) % CONFIG.DAY_LENGTH;
        
        // FIX #4: Update activeFires array
        this.activeFires = [];
        
        // Resource regrowth
        if (this.tick % 20 === 0) {
            this.tiles.forEach(tile => {
                // Forest regrowth
                if (tile.tileType === TileType.FOREST && tile.resource === ResourceType.NONE) {
                    if (Math.random() < CONFIG.TREE_REGROW_CHANCE) {
                        tile.resource = Math.random() < 0.5 ? ResourceType.WOOD : ResourceType.FOOD_BERRY;
                        tile.resourceAmount = this.rng.randInt(1, 3);
                    }
                }
                
                // FIX #5: Water resource regeneration
                if (tile.tileType === TileType.WATER_SHALLOW && tile.resource === ResourceType.NONE) {
                    if (Math.random() < 0.05) { // 5% chance to regenerate water
                        tile.resource = ResourceType.WATER;
                        tile.resourceAmount = 99;
                    } else if (Math.random() < 0.01) { // 1% chance for fish
                        tile.resource = ResourceType.FOOD_FISH;
                        tile.resourceAmount = this.rng.randInt(1, 3);
                    }
                }
                
                // Farm plots grow
                if (tile.structure && tile.structure.type === StructureType.FARM_PLOT) {
                    const seasonMult = {0: 2.0, 1: 1.5, 2: 0.5, 3: 0.1};
                    const growRate = 0.02 * (seasonMult[this.season] || 1.0) * tile.fertility;
                    if (tile.resource === ResourceType.FOOD_GRAIN) {
                        tile.resourceAmount = Math.min(8, tile.resourceAmount + growRate);
                    }
                }
                
                // Campfire fuel decay and track active fires
                if (tile.structure && tile.structure.type === StructureType.CAMPFIRE) {
                    tile.structure.fuel = Math.max(0, tile.structure.fuel - 0.5);
                    tile.structure.age++;
                    
                    // FIX #4: Add to activeFires if still burning
                    if (tile.structure.fuel > 0) {
                        this.activeFires.push({
                            x: tile.structure.x + 0.5,
                            y: tile.structure.y + 0.5
                        });
                    }
                }
            });
        }
    }

    updateEpoch() {
        const pop = this.npcs.filter(n => n.alive).length;
        const totalRecipes = new Set();
        this.npcs.filter(n => n.alive).forEach(n => {
            n.memory.knownRecipes.forEach(r => totalRecipes.add(r));
        });
        
        let totalStructures = 0;
        this.tiles.forEach(t => {
            if (t.structure) totalStructures++;
        });
        
        const maxGen = Math.max(...this.npcs.filter(n => n.alive).map(n => n.generation), 0);
        this.maxGeneration = maxGen;
        
        const oldEpoch = this.epoch;
        
        if (pop <= 0) {
            this.epochName = "Extinction";
            this.epoch = -1;
        } else if (maxGen < 2 && totalStructures < 5) {
            this.epoch = 0;
            this.epochName = "The Spark";
        } else if (maxGen < 4 && totalStructures < 15) {
            this.epoch = 1;
            this.epochName = "The Wander";
        } else if (pop < 50 && totalRecipes.size < 100) {
            this.epoch = 2;
            this.epochName = "The Gathering";
        } else if (pop < 150) {
            this.epoch = 3;
            this.epochName = "The Settling";
        } else if (pop < 500) {
            this.epoch = 4;
            this.epochName = "The Divergence";
        } else {
            this.epoch = 5;
            this.epochName = "The Unknown";
        }
        
        if (this.epoch !== oldEpoch && oldEpoch >= 0) {
            this.logEvent(`=== EPOCH CHANGE: ${this.epochName} ===`);
        }
    }

    update() {
        this.tick++;
        
        this.updateEnvironment();
        
        // Update NPCs
        this.npcs.forEach(npc => {
            if (npc.alive) {
                npc.update();
            }
        });
        
        // FIX #2: Use deathTick instead of age for cleanup
        this.npcs = this.npcs.filter(n => n.alive || (this.tick - n.deathTick < 100));
        
        // Generate terrain around NPCs
        this.npcs.filter(n => n.alive).forEach(npc => {
            for (let dx = -CONFIG.NPC_VISION_RANGE; dx <= CONFIG.NPC_VISION_RANGE; dx++) {
                for (let dy = -CONFIG.NPC_VISION_RANGE; dy <= CONFIG.NPC_VISION_RANGE; dy++) {
                    const dist = Math.sqrt(dx * dx + dy * dy);
                    if (dist <= CONFIG.NPC_VISION_RANGE) {
                        const tile = this.getTile(npc.tileX + dx, npc.tileY + dy);
                        if (tile && (tile.lightLevel > 0.1 || dist <= 2)) {
                            tile.explored = true;
                        }
                    }
                }
            }
        });
        
        // FIX #11: Cap tiles at 50000 and prune if exceeded
        if (this.tiles.size > 50000) {
            const aliveNPCs = this.npcs.filter(n => n.alive);
            
            // Build list of tiles with distance to nearest NPC
            const tilesToPrune = [];
            this.tiles.forEach((tile, key) => {
                if (!tile.explored) {
                    const [x, y] = key.split(',').map(Number);
                    let minDist = Infinity;
                    
                    for (let npc of aliveNPCs) {
                        const dist = Math.sqrt((npc.x - x) ** 2 + (npc.y - y) ** 2);
                        if (dist < minDist) minDist = dist;
                    }
                    
                    tilesToPrune.push({key, dist: minDist});
                }
            });
            
            // Sort by distance (farthest first) and remove excess
            tilesToPrune.sort((a, b) => b.dist - a.dist);
            const toRemove = this.tiles.size - 45000; // Remove down to 45k to have headroom
            for (let i = 0; i < toRemove && i < tilesToPrune.length; i++) {
                this.tiles.delete(tilesToPrune[i].key);
            }
        }
        
        this.updateLighting();
        this.language.updateComplexity(this.npcs.filter(n => n.alive).length);
        
        if (this.tick % 50 === 0) {
            this.updateEpoch();
        }
        
        // Emergency respawn
        const aliveCount = this.npcs.filter(n => n.alive).length;
        if (aliveCount === 0 && this.tick > 100 && Math.random() < 0.01) {
            const npc = new NPC(0.5, 0.5, this);
            this.npcs.push(npc);
            this.logEvent("A stranger emerges from the darkness...");
        }
    }
}

// ============================================================================
// CAMERA & RENDERER
// ============================================================================

class Camera {
    constructor(x = 0, y = 0, zoom = 2.5) {
        this.x = x;
        this.y = y;
        this.zoom = zoom;
        this.targetZoom = zoom;
        this.minZoom = 0.5;
        this.maxZoom = 6.0;
    }

    worldToScreen(wx, wy, canvas) {
        const sx = (wx - this.x) * CONFIG.TILE_SIZE * this.zoom + canvas.width / 2;
        const sy = (wy - this.y) * CONFIG.TILE_SIZE * this.zoom + canvas.height / 2;
        return {x: Math.floor(sx), y: Math.floor(sy)};
    }

    screenToWorld(sx, sy, canvas) {
        const wx = (sx - canvas.width / 2) / (CONFIG.TILE_SIZE * this.zoom) + this.x;
        const wy = (sy - canvas.height / 2) / (CONFIG.TILE_SIZE * this.zoom) + this.y;
        return {x: wx, y: wy};
    }

    update() {
        this.zoom += (this.targetZoom - this.zoom) * 0.15;
    }
}

class Renderer {
    constructor(canvas, minimapCanvas, world, camera) {
        this.canvas = canvas;
        this.minimapCanvas = minimapCanvas;
        this.ctx = canvas.getContext('2d');
        this.minimapCtx = minimapCanvas.getContext('2d');
        this.world = world;
        this.camera = camera;
        this.frameCount = 0;
        this.showGrid = false; // FIX #7: Add showGrid flag

        // Disable image smoothing for pixel-perfect rendering
        this.ctx.imageSmoothingEnabled = false;
        this.minimapCtx.imageSmoothingEnabled = false;
    }

    getTileColor(tile) {
        const baseColors = {
            [TileType.GRASS]: COLORS.GRASS,
            [TileType.SAND]: COLORS.SAND,
            [TileType.WATER_SHALLOW]: COLORS.WATER_SHALLOW,
            [TileType.WATER_DEEP]: COLORS.WATER_DEEP,
            [TileType.STONE]: COLORS.STONE,
            [TileType.DIRT]: COLORS.DIRT,
            [TileType.CLAY]: COLORS.CLAY,
            [TileType.FOREST]: COLORS.GRASS_DARK,
            [TileType.SNOW]: COLORS.SNOW,
            [TileType.FERTILE]: '#328c28',
            [TileType.UNKNOWN]: COLORS.BLACK
        };
        
        let color = baseColors[tile.tileType] || COLORS.BLACK;
        
        // Apply lighting
        if (tile.lightLevel < 1.0) {
            const factor = Math.max(0.05, tile.lightLevel);
            const rgb = this.hexToRgb(color);
            color = rgbToHex(
                Math.floor(rgb.r * factor),
                Math.floor(rgb.g * factor),
                Math.floor(rgb.b * factor)
            );
        }
        
        return color;
    }

    hexToRgb(hex) {
        const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex);
        return result ? {
            r: parseInt(result[1], 16),
            g: parseInt(result[2], 16),
            b: parseInt(result[3], 16)
        } : {r: 0, g: 0, b: 0};
    }

    drawTile(x, y, tile) {
        const screen = this.camera.worldToScreen(x, y, this.canvas);
        const size = Math.floor(CONFIG.TILE_SIZE * this.camera.zoom);
        
        // Cull offscreen
        if (screen.x + size < 0 || screen.x > this.canvas.width) return;
        if (screen.y + size < 0 || screen.y > this.canvas.height) return;
        
        if (!tile.explored) {
            this.ctx.fillStyle = COLORS.DARK;
            this.ctx.fillRect(screen.x, screen.y, size, size);
            return;
        }
        
        // Base tile
        this.ctx.fillStyle = this.getTileColor(tile);
        this.ctx.fillRect(screen.x, screen.y, size, size);
        
        // Water animation
        if ([TileType.WATER_SHALLOW, TileType.WATER_DEEP].includes(tile.tileType)) {
            const wave = Math.floor(Math.sin(this.frameCount * 0.05 + x * 0.3 + y * 0.5) * 15);
            const rgb = this.hexToRgb(this.ctx.fillStyle);
            this.ctx.fillStyle = rgbToHex(
                Math.max(0, Math.min(255, rgb.r + wave)),
                Math.max(0, Math.min(255, rgb.g + wave)),
                Math.max(0, Math.min(255, rgb.b + wave))
            );
            this.ctx.fillRect(screen.x, screen.y, size, size);
        }
        
        // Trees
        if (tile.tileType === TileType.FOREST && tile.lightLevel > 0.1 && size >= 6) {
            if (tile.resource === ResourceType.WOOD && tile.resourceAmount > 0) {
                const rgb = this.hexToRgb(COLORS.TREE_TRUNK);
                this.ctx.fillStyle = rgbToHex(
                    Math.floor(rgb.r * tile.lightLevel),
                    Math.floor(rgb.g * tile.lightLevel),
                    Math.floor(rgb.b * tile.lightLevel)
                );
                const trunkW = Math.max(2, Math.floor(size / 6));
                const trunkH = Math.max(3, Math.floor(size / 3));
                this.ctx.fillRect(
                    screen.x + Math.floor(size / 2) - Math.floor(trunkW / 2),
                    screen.y + Math.floor(size / 2),
                    trunkW, trunkH
                );
                
                const leafRgb = this.hexToRgb(COLORS.TREE_LEAVES);
                this.ctx.fillStyle = rgbToHex(
                    Math.floor(leafRgb.r * tile.lightLevel),
                    Math.floor(leafRgb.g * tile.lightLevel),
                    Math.floor(leafRgb.b * tile.lightLevel)
                );
                const canopySize = Math.max(4, Math.floor(size / 2));
                this.ctx.fillRect(
                    screen.x + Math.floor(size / 2) - Math.floor(canopySize / 2),
                    screen.y + Math.floor(size / 4) - Math.floor(canopySize / 4),
                    canopySize, canopySize
                );
            }
        }
        
        // Resources
        if (tile.resource !== ResourceType.NONE && tile.resourceAmount > 0 && tile.lightLevel > 0.1 && size >= 4) {
            if (tile.resource === ResourceType.FOOD_BERRY) {
                const rgb = this.hexToRgb(COLORS.BERRY);
                this.ctx.fillStyle = rgbToHex(
                    Math.floor(rgb.r * tile.lightLevel),
                    Math.floor(rgb.g * tile.lightLevel),
                    Math.floor(rgb.b * tile.lightLevel)
                );
                const berrySize = Math.max(2, Math.floor(size / 6));
                this.ctx.fillRect(screen.x + Math.floor(size / 3), screen.y + Math.floor(size / 3), berrySize, berrySize);
            }
        }
        
        // Structures
        if (tile.structure && tile.lightLevel > 0.05) {
            this.drawStructure(screen.x, screen.y, size, tile.structure, tile.lightLevel);
        }
    }

    drawStructure(sx, sy, size, structure, light) {
        if (structure.type === StructureType.CAMPFIRE) {
            if (structure.fuel > 0) {
                const fireSize = Math.max(3, Math.floor(size / 3));
                const flicker = Math.floor(Math.random() * 4) - 2;
                
                // Glow
                const gradient = this.ctx.createRadialGradient(
                    sx + size / 2, sy + size / 2, 0,
                    sx + size / 2, sy + size / 2, size * 0.8
                );
                gradient.addColorStop(0, 'rgba(255, 200, 80, 0.3)');
                gradient.addColorStop(1, 'rgba(255, 200, 80, 0)');
                this.ctx.fillStyle = gradient;
                this.ctx.fillRect(sx, sy, size, size);
                
                // Fire
                this.ctx.fillStyle = `rgb(255, ${Math.max(0, 120 + flicker * 10)}, ${Math.max(0, 20 + flicker * 5)})`;
                this.ctx.fillRect(
                    sx + Math.floor(size / 2) - Math.floor(fireSize / 2),
                    sy + Math.floor(size / 2) - Math.floor(fireSize / 2) + flicker,
                    fireSize, fireSize
                );
                
                // Sparks
                if (Math.random() < 0.3) {
                    this.ctx.fillStyle = COLORS.FIRE_GLOW;
                    const sparkX = sx + Math.floor(size / 2) + Math.floor(Math.random() * fireSize * 2) - fireSize;
                    const sparkY = sy + Math.floor(size / 2) - Math.floor(Math.random() * fireSize * 2);
                    this.ctx.fillRect(sparkX, sparkY, 1, 1);
                }
            } else {
                this.ctx.fillStyle = '#3c3732';
                const ashSize = Math.max(2, Math.floor(size / 4));
                this.ctx.fillRect(
                    sx + Math.floor(size / 2) - ashSize,
                    sy + Math.floor(size / 2),
                    ashSize * 2, ashSize
                );
            }
        } else if (structure.type === StructureType.SHELTER) {
            const rgb = this.hexToRgb(COLORS.BUILDING);
            this.ctx.fillStyle = rgbToHex(
                Math.floor(rgb.r * light),
                Math.floor(rgb.g * light),
                Math.floor(rgb.b * light)
            );
            const s = Math.max(4, Math.floor(size * 0.7));
            this.ctx.fillRect(
                sx + Math.floor((size - s) / 2),
                sy + Math.floor((size - s) / 2),
                s, s
            );
        } else if (structure.type === StructureType.WALL) {
            const rgb = this.hexToRgb(COLORS.BUILDING_STONE);
            this.ctx.fillStyle = rgbToHex(
                Math.floor(rgb.r * light),
                Math.floor(rgb.g * light),
                Math.floor(rgb.b * light)
            );
            this.ctx.fillRect(sx + 1, sy + 1, size - 2, size - 2);
        }
    }

    drawNPC(npc) {
        if (!npc.alive) return;
        
        const screen = this.camera.worldToScreen(npc.x, npc.y, this.canvas);
        const tileSize = Math.floor(CONFIG.TILE_SIZE * this.camera.zoom);
        
        // Cull offscreen
        if (screen.x < -tileSize || screen.x > this.canvas.width + tileSize) return;
        if (screen.y < -tileSize || screen.y > this.canvas.height + tileSize) return;
        
        const tile = this.world.getTile(npc.tileX, npc.tileY);
        if (!tile || tile.lightLevel < 0.05) return;
        
        const light = tile.lightLevel;
        const npcSize = Math.max(3, Math.floor(tileSize * 0.5));
        
        // Body color
        const bodyColor = rgbToHex(
            Math.max(0, Math.min(255, Math.floor(npc.color.r * light))),
            Math.max(0, Math.min(255, Math.floor(npc.color.g * light))),
            Math.max(0, Math.min(255, Math.floor(npc.color.b * light)))
        );
        
        const bodyX = screen.x + Math.floor((tileSize - npcSize) / 2);
        const bodyY = screen.y + Math.floor((tileSize - npcSize) / 2);
        
        // Animation bob
        const bob = Math.floor(Math.sin(this.frameCount * 0.15 + npc.id) * Math.max(1, npcSize / 6));
        
        // Body
        this.ctx.fillStyle = bodyColor;
        this.ctx.fillRect(bodyX, bodyY + bob, npcSize, npcSize);
        
        // Head
        const headRgb = this.hexToRgb(bodyColor);
        const headColor = rgbToHex(
            Math.min(255, headRgb.r + 30),
            Math.min(255, headRgb.g + 30),
            Math.min(255, headRgb.b + 30)
        );
        const headSize = Math.max(2, Math.floor(npcSize / 2));
        this.ctx.fillStyle = headColor;
        this.ctx.fillRect(
            bodyX + Math.floor((npcSize - headSize) / 2),
            bodyY + bob - headSize,
            headSize, headSize
        );
        
        // Eyes
        if (npcSize >= 4) {
            this.ctx.fillStyle = `rgb(${Math.floor(220 * light)}, ${Math.floor(220 * light)}, ${Math.floor(220 * light)})`;
            const eyeY = bodyY + bob - headSize + Math.max(1, Math.floor(headSize / 3));
            this.ctx.fillRect(bodyX + Math.floor((npcSize - headSize) / 2) + 1, eyeY, 1, 1);
            this.ctx.fillRect(bodyX + Math.floor((npcSize + headSize) / 2) - 2, eyeY, 1, 1);
        }
        
        // Speech bubble
        if (npc.speechBubble && npc.speechTimer > 0) {
            this.ctx.fillStyle = 'rgba(0, 0, 0, 0.7)';
            this.ctx.fillRect(bodyX - 10, bodyY + bob - headSize - 15, 30, 12);
            this.ctx.fillStyle = '#fff';
            this.ctx.font = '10px monospace';
            this.ctx.fillText(npc.speechBubble, bodyX - 7, bodyY + bob - headSize - 6);
        }
    }

    drawMinimap() {
        const ctx = this.minimapCtx;
        const canvas = this.minimapCanvas;
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        ctx.fillStyle = 'rgba(0, 0, 0, 0.8)';
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        
        // Find bounds
        const exploredTiles = [];
        this.world.tiles.forEach((tile, key) => {
            if (tile.explored) {
                const [x, y] = key.split(',').map(Number);
                exploredTiles.push({x, y, tile});
            }
        });
        
        if (exploredTiles.length === 0) return;
        
        const minX = Math.min(...exploredTiles.map(t => t.x));
        const maxX = Math.max(...exploredTiles.map(t => t.x));
        const minY = Math.min(...exploredTiles.map(t => t.y));
        const maxY = Math.max(...exploredTiles.map(t => t.y));
        
        const rangeX = Math.max(1, maxX - minX + 1);
        const rangeY = Math.max(1, maxY - minY + 1);
        const scale = Math.min(canvas.width / rangeX, canvas.height / rangeY);
        
        // Draw tiles
        exploredTiles.forEach(({x, y, tile}) => {
            const px = Math.floor((x - minX) * scale);
            const py = Math.floor((y - minY) * scale);
            const ps = Math.max(1, Math.floor(scale));
            
            let color = this.getTileColor(tile);
            const rgb = this.hexToRgb(color);
            color = rgbToHex(
                Math.min(255, rgb.r + 30),
                Math.min(255, rgb.g + 30),
                Math.min(255, rgb.b + 30)
            );
            
            ctx.fillStyle = color;
            if (ps > 0) {
                ctx.fillRect(px, py, ps, ps);
            }
        });
        
        // Draw NPCs
        this.world.npcs.filter(n => n.alive).forEach(npc => {
            const px = Math.floor((npc.x - minX) * scale);
            const py = Math.floor((npc.y - minY) * scale);
            ctx.fillStyle = '#fff';
            ctx.fillRect(px, py, 2, 2);
        });
    }

    render() {
        this.frameCount++;
        this.ctx.fillStyle = COLORS.BLACK;
        this.ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);
        
        // Calculate visible range
        const topLeft = this.camera.screenToWorld(0, 0, this.canvas);
        const bottomRight = this.camera.screenToWorld(this.canvas.width, this.canvas.height, this.canvas);
        
        const tileLeft = Math.floor(topLeft.x) - 1;
        const tileTop = Math.floor(topLeft.y) - 1;
        const tileRight = Math.floor(bottomRight.x) + 2;
        const tileBottom = Math.floor(bottomRight.y) + 2;
        
        // Draw tiles
        for (let x = tileLeft; x <= tileRight; x++) {
            for (let y = tileTop; y <= tileBottom; y++) {
                const tile = this.world.getTile(x, y);
                if (tile) {
                    this.drawTile(x, y, tile);
                }
            }
        }
        
        // Draw NPCs
        this.world.npcs.forEach(npc => this.drawNPC(npc));
        
        // FIX #7: Draw grid if enabled
        if (this.showGrid) {
            this.ctx.strokeStyle = 'rgba(100, 100, 100, 0.3)';
            this.ctx.lineWidth = 1;
            
            for (let x = tileLeft; x <= tileRight; x++) {
                const screen = this.camera.worldToScreen(x, 0, this.canvas);
                this.ctx.beginPath();
                this.ctx.moveTo(screen.x, 0);
                this.ctx.lineTo(screen.x, this.canvas.height);
                this.ctx.stroke();
            }
            
            for (let y = tileTop; y <= tileBottom; y++) {
                const screen = this.camera.worldToScreen(0, y, this.canvas);
                this.ctx.beginPath();
                this.ctx.moveTo(0, screen.y);
                this.ctx.lineTo(this.canvas.width, screen.y);
                this.ctx.stroke();
            }
        }
        
        // Draw minimap
        this.drawMinimap();
    }
}

// ============================================================================
// GAME CLASS
// ============================================================================

class Game {
    constructor() {
        this.canvas = document.getElementById('gameCanvas');
        this.minimapCanvas = document.getElementById('minimap');
        this.loadingScreen = document.getElementById('loadingScreen');

        this.setupCanvas();
        
        this.world = new World(Math.floor(Math.random() * 999999));
        this.camera = new Camera(0, 0, 2.5);
        this.renderer = new Renderer(this.canvas, this.minimapCanvas, this.world, this.camera);
        
        this.running = false;
        this.simSpeed = 1; // 0=paused, 1=normal, 2=2x, 3=5x
        this.showGrid = false;
        this.selectedNPC = null;
        this.followingNPC = false;
        
        this.ticksPerSpeed = {0: 0, 1: 1, 2: 2, 3: 5};
        
        this.setupControls();
        this.setupInput();
        
        // Hide loading screen
        setTimeout(() => {
            this.loadingScreen.style.display = 'none';
            this.start();
        }, 1000);
    }

    setupCanvas() {
        const resize = () => {
            this.canvas.width = window.innerWidth;
            this.canvas.height = window.innerHeight;
        };
        resize();
        window.addEventListener('resize', resize);
    }

    setupControls() {
        document.getElementById('pauseBtn').addEventListener('click', () => {
            this.simSpeed = this.simSpeed > 0 ? 0 : 1;
            this.updateControlButtons();
        });
        
        document.getElementById('speed1Btn').addEventListener('click', () => {
            this.simSpeed = 1;
            this.updateControlButtons();
        });
        
        document.getElementById('speed2Btn').addEventListener('click', () => {
            this.simSpeed = 2;
            this.updateControlButtons();
        });
        
        document.getElementById('speed3Btn').addEventListener('click', () => {
            this.simSpeed = 3;
            this.updateControlButtons();
        });
        
        document.getElementById('gridBtn').addEventListener('click', () => {
            this.showGrid = !this.showGrid;
            this.updateControlButtons();
        });
        
        document.getElementById('followBtn').addEventListener('click', () => {
            const alive = this.world.npcs.filter(n => n.alive);
            if (alive.length > 0) {
                if (this.selectedNPC && this.followingNPC) {
                    const idx = alive.indexOf(this.selectedNPC);
                    this.selectedNPC = alive[(idx + 1) % alive.length];
                } else {
                    this.selectedNPC = alive[Math.floor(Math.random() * alive.length)];
                }
                this.followingNPC = true;
            }
        });
    }

    updateControlButtons() {
        const pauseBtn = document.getElementById('pauseBtn');
        pauseBtn.textContent = this.simSpeed === 0 ? '▶ Play' : '⏸ Pause';
        pauseBtn.classList.toggle('active', this.simSpeed === 0);
        
        document.getElementById('speed1Btn').classList.toggle('active', this.simSpeed === 1);
        document.getElementById('speed2Btn').classList.toggle('active', this.simSpeed === 2);
        document.getElementById('speed3Btn').classList.toggle('active', this.simSpeed === 3);
        document.getElementById('gridBtn').classList.toggle('active', this.showGrid);
    }

    setupInput() {
        // Mouse controls
        let dragging = false;
        let lastX, lastY;
        
        this.canvas.addEventListener('mousedown', (e) => {
            if (e.button === 0) {
                dragging = true;
                lastX = e.clientX;
                lastY = e.clientY;
            }
        });
        
        this.canvas.addEventListener('mousemove', (e) => {
            if (dragging) {
                const dx = e.clientX - lastX;
                const dy = e.clientY - lastY;
                this.camera.x -= dx / (CONFIG.TILE_SIZE * this.camera.zoom);
                this.camera.y -= dy / (CONFIG.TILE_SIZE * this.camera.zoom);
                lastX = e.clientX;
                lastY = e.clientY;
                this.followingNPC = false;
            }
        });
        
        this.canvas.addEventListener('mouseup', () => {
            dragging = false;
        });
        
        this.canvas.addEventListener('wheel', (e) => {
            e.preventDefault();
            const delta = e.deltaY > 0 ? -0.3 : 0.3;
            this.camera.targetZoom = Math.max(
                this.camera.minZoom,
                Math.min(this.camera.maxZoom, this.camera.targetZoom + delta)
            );
        });
        
        this.canvas.addEventListener('click', (e) => {
            const world = this.camera.screenToWorld(e.clientX, e.clientY, this.canvas);
            let closest = null;
            let closestDist = 2.0;
            
            this.world.npcs.filter(n => n.alive).forEach(npc => {
                const dist = Math.sqrt((npc.x - world.x) ** 2 + (npc.y - world.y) ** 2);
                if (dist < closestDist) {
                    closestDist = dist;
                    closest = npc;
                }
            });
            
            if (closest) {
                this.selectedNPC = closest;
                this.followingNPC = false;
                this.updateNPCDetail();
            } else {
                this.selectedNPC = null;
                document.getElementById('npcDetail').style.display = 'none';
            }
        });
        
        // Touch controls for mobile
        let touchStartX, touchStartY;
        this.canvas.addEventListener('touchstart', (e) => {
            e.preventDefault();
            if (e.touches.length === 1) {
                touchStartX = e.touches[0].clientX;
                touchStartY = e.touches[0].clientY;
            }
        });
        
        this.canvas.addEventListener('touchmove', (e) => {
            e.preventDefault();
            if (e.touches.length === 1) {
                const dx = e.touches[0].clientX - touchStartX;
                const dy = e.touches[0].clientY - touchStartY;
                this.camera.x -= dx / (CONFIG.TILE_SIZE * this.camera.zoom);
                this.camera.y -= dy / (CONFIG.TILE_SIZE * this.camera.zoom);
                touchStartX = e.touches[0].clientX;
                touchStartY = e.touches[0].clientY;
                this.followingNPC = false;
            }
        });
        
        // Keyboard
        const keys = {};
        window.addEventListener('keydown', (e) => {
            keys[e.key] = true;
            
            if (e.key === ' ') {
                e.preventDefault();
                this.simSpeed = this.simSpeed > 0 ? 0 : 1;
                this.updateControlButtons();
            }
        });
        
        window.addEventListener('keyup', (e) => {
            keys[e.key] = false;
        });
        
        // Camera movement with keys
        setInterval(() => {
            const speed = 0.3 / this.camera.zoom;
            if (keys['w'] || keys['ArrowUp']) {
                this.camera.y -= speed;
                this.followingNPC = false;
            }
            if (keys['s'] || keys['ArrowDown']) {
                this.camera.y += speed;
                this.followingNPC = false;
            }
            if (keys['a'] || keys['ArrowLeft']) {
                this.camera.x -= speed;
                this.followingNPC = false;
            }
            if (keys['d'] || keys['ArrowRight']) {
                this.camera.x += speed;
                this.followingNPC = false;
            }
        }, 16);
    }

    updateHUD() {
        const alive = this.world.npcs.filter(n => n.alive);
        const pop = alive.length;
        
        // Basic stats
        document.getElementById('population').textContent = pop;
        document.getElementById('population').className = pop > 3 ? 'stat-value' : 'stat-bad';
        document.getElementById('maxGen').textContent = this.world.maxGeneration;
        
        let structures = 0;
        this.world.tiles.forEach(t => {
            if (t.structure) structures++;
        });
        document.getElementById('structures').textContent = structures;
        
        let explored = 0;
        this.world.tiles.forEach(t => {
            if (t.explored) explored++;
        });
        document.getElementById('explored').textContent = explored;
        
        // Epoch
        document.getElementById('epochName').textContent = this.world.epochName;
        
        // Time
        const day = Math.floor(this.world.tick / CONFIG.DAY_LENGTH);
        const phase = this.world.isNight ? '🌙' : '☀';
        const season = SeasonNames[this.world.season];
        document.getElementById('timeDisplay').textContent = `Day ${day} ${phase} ${season}`;
        
        // Resources
        const totalResources = {};
        alive.forEach(npc => {
            for (let [res, count] of Object.entries(npc.inventory)) {
                totalResources[res] = (totalResources[res] || 0) + count;
            }
        });
        
        const resourceList = document.getElementById('resourceList');
        const sorted = Object.entries(totalResources).sort((a, b) => b[1] - a[1]).slice(0, 8);
        resourceList.innerHTML = sorted.map(([res, count]) => {
            const name = ResourceNames[res] || res;
            return `<div style="margin: 2px 0;">  ${name}: ${count}</div>`;
        }).join('');
        
        // Recipes
        const allRecipes = new Set();
        alive.forEach(n => n.memory.knownRecipes.forEach(r => allRecipes.add(r)));
        document.getElementById('recipes').textContent = 
            `${allRecipes.size}/${Object.keys(CRAFTING_RECIPES).length}`;
        
        // Language
        const langLevel = CommunicationLevelNames[this.world.language.complexityLevel];
        const wordCount = Object.keys(this.world.language.lexicon).length;
        document.getElementById('language').textContent = `${langLevel} (${wordCount} words)`;
        
        // Skills
        const avgSkills = {};
        alive.forEach(npc => {
            for (let [skill, level] of Object.entries(npc.memory.skills)) {
                avgSkills[skill] = (avgSkills[skill] || 0) + level;
            }
        });
        for (let skill in avgSkills) {
            avgSkills[skill] /= pop;
        }
        
        const skillsList = document.getElementById('skillsList');
        const topSkills = Object.entries(avgSkills).sort((a, b) => b[1] - a[1]).slice(0, 4);
        skillsList.innerHTML = topSkills.map(([skill, level]) => {
            const barWidth = Math.floor(level * 80);
            const color = `rgb(100, ${Math.floor(100 + level * 155)}, 100)`;
            return `
                <div class="need-bar">
                    <div class="need-name" style="font-size: 10px;">${skill}</div>
                    <div class="need-bar-bg" style="flex: 1; margin-left: 5px;">
                        <div style="width: ${barWidth}px; height: 100%; background: ${color};"></div>
                    </div>
                </div>
            `;
        }).join('');
        
        // Event log
        const eventList = document.getElementById('eventList');
        const recentEvents = this.world.eventLog.slice(-12);
        eventList.innerHTML = recentEvents.map(({tick, message}) => {
            let className = 'event-item';
            if (message.includes('===')) className += ' event-highlight';
            else if (message.includes('died')) className += ' event-bad';
            else if (message.includes('Birth') || message.includes('built') || 
                     message.includes('crafted') || message.includes('discovered')) {
                className += ' event-good';
            }
            
            const displayMsg = message.length > 45 ? message.substring(0, 42) + '...' : message;
            return `<div class="${className}">${displayMsg}</div>`;
        }).join('');
    }

    updateNPCDetail() {
        if (!this.selectedNPC || !this.selectedNPC.alive) {
            document.getElementById('npcDetail').style.display = 'none';
            return;
        }
        
        const npc = this.selectedNPC;
        const detail = document.getElementById('npcDetail');
        detail.style.display = 'block';
        
        let html = `
            <div style="color: #ffd964; font-size: 14px; margin-bottom: 5px;">
                NPC #${npc.id} (Gen ${npc.generation})
            </div>
            <div style="font-size: 11px; margin: 3px 0;">Age: ${npc.age}/${CONFIG.NPC_MAX_AGE}</div>
            <div style="font-size: 11px; margin: 3px 0; color: ${npc.health > 0.5 ? '#64dc64' : '#dc6464'}">
                Health: ${Math.floor(npc.health * 100)}%
            </div>
            <div style="font-size: 11px; margin: 3px 0;">Energy: ${Math.floor(npc.energy * 100)}%</div>
            <div class="section-separator"></div>
            <div style="font-size: 11px; color: #969696; margin: 5px 0;">Needs:</div>
        `;
        
        for (let needType of Object.values(NeedType)) {
            if (typeof needType === 'number' && npc.unlockedNeeds.has(needType)) {
                const val = npc.needs[needType];
                const name = NeedNames[needType];
                const barWidth = Math.floor(val * 100);
                const color = `rgb(${Math.floor(val * 255)}, ${Math.floor((1 - val) * 200)}, 50)`;
                
                html += `
                    <div class="need-bar">
                        <div class="need-name">${name.substring(0, 10)}</div>
                        <div class="need-bar-bg">
                            <div class="need-bar-fill" style="width: ${barWidth}px; background: ${color};"></div>
                        </div>
                    </div>
                `;
            }
        }
        
        html += `<div class="section-separator"></div>`;
        html += `<div style="font-size: 11px; margin: 3px 0;">Action: ${ActionNames[npc.currentAction]}</div>`;
        
        if (Object.keys(npc.inventory).length > 0) {
            html += `<div style="font-size: 11px; margin: 5px 0 3px 0;">Inventory (${npc.totalItems}/${CONFIG.NPC_MAX_CARRY}):</div>`;
            for (let [res, count] of Object.entries(npc.inventory).slice(0, 5)) {
                const name = (ResourceNames[res] || res).substring(0, 12);
                html += `<div style="font-size: 10px; margin: 2px 0;">  ${name}: ${count}</div>`;
            }
        }
        
        html += `<div style="font-size: 10px; margin-top: 5px;">Recipes: ${npc.memory.knownRecipes.size}</div>`;
        
        detail.innerHTML = html;
    }

    update() {
        this.camera.update();
        
        // Follow NPC
        if (this.followingNPC && this.selectedNPC && this.selectedNPC.alive) {
            this.camera.x += (this.selectedNPC.x - this.camera.x) * 0.1;
            this.camera.y += (this.selectedNPC.y - this.camera.y) * 0.1;
        }
        
        // Simulation ticks
        const ticks = this.ticksPerSpeed[this.simSpeed] || 1;
        for (let i = 0; i < ticks; i++) {
            this.world.update();
        }
        
        // Update HUD (less frequently)
        if (this.world.tick % 5 === 0) {
            this.updateHUD();
        }
        
        if (this.selectedNPC && this.world.tick % 10 === 0) {
            this.updateNPCDetail();
        }
    }

    render() {
        this.renderer.showGrid = this.showGrid; // FIX #7: Pass showGrid to renderer
        this.renderer.render();
    }

    gameLoop = () => {
        if (this.running) {
            this.update();
            this.render();
            requestAnimationFrame(this.gameLoop);
        }
    }

    start() {
        this.running = true;
        this.updateControlButtons();
        this.gameLoop();
    }

    stop() {
        this.running = false;
    }
}

// ============================================================================
// INITIALIZATION
// ============================================================================

window.addEventListener('load', () => {
    new Game();
});
