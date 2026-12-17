'use strict';
// Rho Network: your vault as a living 3D star system. PolyForm Strict 1.0.0 licence, (c) 2026 Clowsuzu.
// Each top folder is an orbit, its notes the planets, links the lines between them; the sky reacts as you write.
// Drawn on a canvas (the asteroid belts on WebGL2 where there is one). No libraries and no network: it reads the vault
// and Obsidian's link cache, keeps its own small state (the note box's size, how often notes are opened, the sky's
// stars) in local storage and a spare copy of its settings in the vault's config folder, and writes a note only when
// you type in the note box with EDIT on.
const { Plugin, ItemView, MarkdownRenderer, Component, Menu, FuzzySuggestModal, PluginSettingTab, Setting } = require('obsidian');

let VIEW = 'rho-network', KEY = 'rho-network';
const PUBLIC = true;
const DEFAULTS = {
  log: false, groupBy: 'auto',
  theme: 'deep', darkness: 50, ringSpacing: 50, stars: 100, glow: 200, spin: 100, intro: false, quality: 'balanced', novas: 'normal', blackHole: true, exclude: [],
  ringNames: false, nearNames: false, rockets: true, rocketsPer5: 6, belt2: true,
  planetSize: 150, globeSize: 150,
  links: 15, ringTilt: 100, ringRandomTilt: false, ringTiltSeed: 1,
  planetColors: 'mono',
  tourIdle: 'off',
  panelWidth: 260, openLoops: false, comets: false,
  flyToNotes: false, ambient: 0, rim: 0, orbitBright: 60, hints: true,
  twoNotes: false,
  blackHoleEnabled: true, blackHolePreset: 'nebula', blackHoleColor: 'auto', blackHoleColorCustom: '#f0b868', blackHoleScale: 100, blackHoleSpeed: 100, lensStrength: 100, lensRim: 35, lensRadius: 100, lensColor: 'auto', lensColorCustom: '#9fd8ff', bhJets: false, bhJetShape: 'helix', bhJetColor: 'violet', bhJetColorCustom: '#a855f7', bhJetIntensity: 100, bhJetLength: 100, bhJetWidth: 100, bhJetSpeed: 100, bhJetSpread: 100, nebulaIntensity: 100, hubPulse: true,
  beaming: 100, exposure: 105, showBgColor: true, showBgStars: true, bgTint: 'auto', bgTintCustom: '#0c1220', skyStyle: 'starfield', skyOpacity: 100, shootingStars: true, starTwinkle: 100,
  orbitColor: 'white', orbitColorCustom: '#ffffff', orbitSpin: 100, beltColor: 'theme', beltColorCustom: '#d9b56c', beltSpin: 100,
  linkColor: 'theme', linkColorCustom: '#9fd8ff', linkPulses: true, linkPulseSpeed: 100, curvedLinks: true, linkCurve: 35, dofBokeh: true, dofStrength: 55, lensFlare: true, lensFlareIntensity: 70, fgDust: true, fgDustOpacity: 65, constellationMode: false, celestialGrid: true, constellationLabels: true, highlightMode: 'off', gravityWell: false, gravityDepth: 100, gravityOpacity: 55, magnetosphere: false, magnetosphereOpacity: 70, keplerEcc: 0, apsidalPrecession: true, gravWaves: false, rocheTidal: false, darkMatterHalo: false, hawkingRays: false, hrDiagram: false, pinnedNotes: [], saturnRings: true, saturnMinLinks: 6, clusterNebula: true, clusterNebulaOpacity: 60, cometTails: true, cometDays: 3, pulsarBeams: true, clickRipples: true, hoverFocus: true, planetFolders: [], ringPreset: 'default', ringRandomColor: false, ringColorSeed: 1, diskPreset: 'default', diskRandomColor: false, diskColorSeed: 1, extraDisks: 2, diskGap: 100, diskSpacing: 100, diskOpacity: 100, diskThickness: 100, diskTilt: 100, diskRandomTilt: false, diskTiltSeed: 1, showVaultName: true, multiStar: false, multiStarMin: 15, multiStarScale: 100, multiStarStyle: 'blackhole', tourMode: 'auto', camSpin: 100, galaxyPreset: 'manual',
  welcomed: false,
  guideSeen: 0,
};
const SETTINGS = [
  { sec: 'Colours' },
  { key: 'galaxyPreset', name: 'Galaxy colour preset', desc: 'One-click coordinated colour scheme for the whole galaxy. Changing any individual colour below switches this to Manual.', choice: [['manual', 'Manual'], ['interstellar', 'Interstellar'], ['nebula', 'Nebula'], ['cyberpunk', 'Cyberpunk'], ['aurora', 'Aurora'], ['crimson', 'Crimson'], ['solar', 'Solar Flare'], ['abyssal', 'Abyssal Ocean'], ['sakura', 'Sakura'], ['emerald', 'Emerald Matrix'], ['synthwave', 'Synthwave'], ['glacier', 'Glacier Frost'], ['amethyst', 'Royal Amethyst'], ['midnight', 'Midnight Gold'], ['obsidian', 'Obsidian Void']] },
  { key: 'theme', name: 'Theme', desc: 'The colour of the space round the system and UI accents. Paper is the light one.', choice: [['deep', 'Deep space'], ['dusk', 'Dusk'], ['ember', 'Ember'], ['paper', 'Paper'], ['abyssal', 'Abyssal Blue'], ['aurora', 'Aurora Teal'], ['crimson', 'Crimson Void'], ['amethyst', 'Amethyst'], ['emerald', 'Emerald Space'], ['void', 'Pure Void']] },
  { key: 'planetColors', name: 'Planet colours', desc: 'Choose a built-in planet colour palette, Age (by last edit time), or Classic (Obsidian graph colour groups, then nine colours by folder).', choice: [['sand', 'Sand'], ['mono', 'Black & white'], ['dusk', 'Dusk'], ['halloween', 'Halloween'], ['cyberpunk', 'Cyberpunk'], ['aurora', 'Aurora'], ['nebula', 'Nebula'], ['solar', 'Solar'], ['ocean', 'Ocean'], ['sakura', 'Sakura'], ['emerald', 'Emerald'], ['crimson', 'Crimson'], ['sunset', 'Sunset'], ['frost', 'Frost'], ['pastel', 'Pastel'], ['gold', 'Royal Gold'], ['vapor', 'Synthwave'], ['age', 'Age'], ['rainbow', 'Classic']] },
  { key: 'blackHoleColor', name: 'Black hole colour', desc: 'Colour tint for the accretion disk, crescent, and photon ring.', choice: [['auto', 'Auto'], ['gold', 'Interstellar Gold'], ['ice', 'Glacier Blue'], ['violet', 'Nebula Violet'], ['crimson', 'Crimson'], ['emerald', 'Emerald'], ['cyan', 'Electric Cyan'], ['white', 'Pure White'], ['sakura', 'Sakura Rose'], ['solar', 'Solar Flare'], ['azure', 'Deep Azure'], ['magenta', 'Neon Magenta'], ['aurora', 'Aurora Teal'], ['champagne', 'Champagne Gold'], ['indigo', 'Indigo'], ['coral', 'Coral Sunset'], ['custom', 'Custom']] },
  { key: 'blackHoleColorCustom', name: 'Custom black hole colour', desc: 'Custom hex colour for the central black hole.', color: true, when: ['blackHoleColor', 'custom'] },
  { key: 'darkness', name: 'Darkness', desc: 'How dark the space is: the soft light round the system and the shadow at the edges.', range: [0, 100, 5] },
  { key: 'showBgColor', name: 'Show background colour', desc: 'Show or hide the space background tint colour (off = pure deep-black space).', toggle: true },
  { key: 'bgTint', name: 'Background colour', desc: 'Tint of the space background behind the black hole and stars.', choice: [['auto', 'Match theme / BH'], ['void', 'Pure void'], ['navy', 'Night navy'], ['nebula', 'Deep purple'], ['ember', 'Warm dust'], ['ocean', 'Deep ocean'], ['jade', 'Dark jade'], ['blood', 'Blood dusk'], ['indigo', 'Midnight indigo'], ['plum', 'Royal plum'], ['slate', 'Cold slate'], ['charcoal', 'Warm charcoal'], ['custom', 'Custom']] },
  { key: 'bgTintCustom', name: 'Custom background colour', desc: 'Custom hex colour for the space background.', color: true, when: ['bgTint', 'custom'] },
  { key: 'skyStyle', name: 'Space background', desc: '360° real space starfield & nebula skybox.', choice: [['starfield', 'Real Space'], ['milkyway', 'Milky Way'], ['nebula', 'Cosmic Nebula'], ['aurora', 'Aurora Cosmos'], ['deepfield', 'Deep Field'], ['supernova', 'Supernova'], ['pillars', 'Golden Pillars'], ['minimal', 'Minimal Stars']] },
  { key: 'skyOpacity', name: 'Space background opacity', desc: 'Opacity / brightness of the 360° galaxy & nebula background (0% hides it).', range: [0, 200, 5], unit: '%' },
  { key: 'showBgStars', name: 'Show background stars', desc: 'Show or hide the background starfield behind the galaxy.', toggle: true },
  { key: 'shootingStars', name: 'Shooting stars', desc: 'Occasional shooting stars & meteors streaking across the space background.', toggle: true },
  { key: 'ringPreset', name: 'Ring preset', desc: 'Coordinated multi-ring colour preset for all orbit rings.', choice: [['default', 'Default'], ['interstellar', 'Interstellar'], ['nebula', 'Nebula'], ['cyberpunk', 'Cyberpunk'], ['aurora', 'Aurora'], ['crimson', 'Crimson'], ['ocean', 'Ocean'], ['sakura', 'Sakura'], ['emerald', 'Emerald'], ['sunset', 'Sunset'], ['frost', 'Frost'], ['amethyst', 'Amethyst'], ['midnight', 'Midnight Gold'], ['pastel', 'Pastel'], ['mono', 'Monochrome'], ['halloween', 'Halloween']] },
  { key: 'ringRandomColor', name: 'Random ring colours', desc: 'Give each orbit ring a vibrant randomized colour.', toggle: true },
  { act: 'shuffleRingColor', name: 'Shuffle ring colours', btn: 'Randomize', desc: 'Generate new random colours for all orbit rings.' },
  { key: 'orbitColor', name: 'Orbit ring colour', desc: 'Single colour for the orbit rings (clears Ring preset).', choice: [['white', 'White'], ['theme', 'Theme'], ['planet', 'Match planets'], ['sand', 'Warm sand'], ['cyan', 'Ice blue'], ['rose', 'Rose'], ['gold', 'Gold'], ['violet', 'Violet'], ['emerald', 'Emerald'], ['crimson', 'Crimson'], ['amber', 'Amber'], ['magenta', 'Magenta'], ['teal', 'Teal'], ['lavender', 'Lavender'], ['sakura', 'Sakura'], ['silver', 'Silver'], ['copper', 'Copper'], ['neoncyan', 'Neon cyan'], ['custom', 'Custom']] },
  { key: 'orbitColorCustom', name: 'Custom orbit ring colour', desc: 'Custom hex colour for orbit rings.', color: true, when: ['orbitColor', 'custom'] },
  { key: 'diskPreset', name: 'Accretion disk preset', desc: 'Coordinated multi-band colour preset for asteroid belts and dust.', choice: [['default', 'Default'], ['interstellar', 'Interstellar'], ['nebula', 'Nebula'], ['cyberpunk', 'Cyberpunk'], ['aurora', 'Aurora'], ['crimson', 'Crimson'], ['ocean', 'Ocean'], ['sakura', 'Sakura'], ['emerald', 'Emerald'], ['sunset', 'Sunset'], ['frost', 'Frost'], ['amethyst', 'Amethyst'], ['royal', 'Royal Gold'], ['solar', 'Solar Flare'], ['silver', 'Silver Rings'], ['ember', 'Solar Ember']] },
  { key: 'diskRandomColor', name: 'Random disk colours', desc: 'Give each accretion disk its own vibrant randomized colour palette.', toggle: true },
  { act: 'shuffleDiskColor', name: 'Shuffle disk colours', btn: 'Randomize', desc: 'Generate new random colours for all accretion disks.' },
  { key: 'beltColor', name: 'Asteroid belt colour', desc: 'Colour palette of the asteroid belts and dust (clears Accretion disk preset).', choice: [['theme', 'Theme'], ['ice', 'Ice blue'], ['gold', 'Gold'], ['rose', 'Rose'], ['white', 'White'], ['violet', 'Violet'], ['emerald', 'Emerald'], ['crimson', 'Crimson'], ['amber', 'Amber'], ['magenta', 'Magenta'], ['teal', 'Teal'], ['lavender', 'Lavender'], ['sakura', 'Sakura'], ['silver', 'Silver'], ['copper', 'Copper'], ['neoncyan', 'Neon cyan'], ['custom', 'Custom']] },
  { key: 'beltColorCustom', name: 'Custom asteroid belt colour', desc: 'Custom hex colour for asteroid belts.', color: true, when: ['beltColor', 'custom'] },
  { key: 'linkColor', name: 'Link line colour', desc: 'Colour of the network link lines.', choice: [['theme', 'Theme'], ['white', 'White'], ['sand', 'Warm sand'], ['cyan', 'Ice blue'], ['rose', 'Rose'], ['gold', 'Gold'], ['violet', 'Violet'], ['emerald', 'Emerald'], ['crimson', 'Crimson'], ['amber', 'Amber'], ['magenta', 'Magenta'], ['teal', 'Teal'], ['lavender', 'Lavender'], ['sakura', 'Sakura'], ['silver', 'Silver'], ['copper', 'Copper'], ['neoncyan', 'Neon cyan'], ['custom', 'Custom']] },
  { key: 'linkColorCustom', name: 'Custom link line colour', desc: 'Custom hex colour for link lines.', color: true, when: ['linkColor', 'custom'] },
  { key: 'links', name: 'Link line opacity', desc: 'Opacity of the connection lines between linked notes (0% hides ambient links; hovered and open notes still show theirs).', range: [0, 100, 1], unit: '%' },
  { key: 'linkPulses', name: 'Synaptic link pulses', desc: 'Glowing energy pulses travelling along link lines between connected notes.', toggle: true },
  { key: 'linkPulseSpeed', name: 'Pulse speed', desc: 'How fast synaptic light pulses travel along link lines.', range: [20, 300, 10], unit: '%', when: ['linkPulses', true] },
  { key: 'curvedLinks', name: 'Curved gravity links', desc: 'Bend link lines softly toward the central black hole like magnetic field lines or plasma bridges.', toggle: true },
  { key: 'linkCurve', name: 'Link curve strength', desc: 'How strongly link lines curve toward the galactic center.', range: [0, 100, 5], unit: '%', when: ['curvedLinks', true] },
  { key: 'ambient', name: 'Ambient glow', desc: 'A soft light that fills the space round the whole system, so it stands out from the dark behind it. (Not on Paper.)', range: [0, 100, 1], unit: '%' },
  { act: 'resetColors', name: 'Reset colours', btn: 'Reset', desc: 'Restore all colour presets and custom colours back to defaults.' },
  { sec: 'Size and spacing' },
  { key: 'planetSize', name: 'Planet size', desc: 'How big the planets are. In a big vault the notes drawn as specks of dust on their orbit grow a little with them.', range: [30, 150, 5], unit: '%' },
  { key: 'saturnRings', name: 'Saturn rings (pillar notes)', desc: 'Give highly-linked pillar notes tilted luminous Saturn rings.', toggle: true },
  { key: 'saturnMinLinks', name: 'Min links for Saturn ring', desc: 'Minimum links a note needs to earn a Saturn ring.', range: [3, 25, 1], when: ['saturnRings', true] },
  { key: 'clusterNebula', name: 'Volumetric nebula clouds', desc: 'Soft luminous nebula gas clouds embracing spiral arms, star systems, and dense orbit clusters.', toggle: true },
  { key: 'clusterNebulaOpacity', name: 'Nebula cloud intensity', desc: 'Brightness of the volumetric cluster nebula clouds.', range: [10, 150, 5], unit: '%', when: ['clusterNebula', true] },
  { key: 'cometTails', name: 'Comet tails (recent notes)', desc: 'Recently edited notes trail glowing comet tails along their orbits.', toggle: true },
  { key: 'cometDays', name: 'Comet recency window', desc: 'Notes edited within this many days display a glowing comet tail.', range: [1, 30, 1], unit: 'd', when: ['cometTails', true] },
  { key: 'pulsarBeams', name: 'Pulsar / neutron beams', desc: 'Sweeping twin pulsar light beams rotating from star systems and top hub planets.', toggle: true },
  { key: 'clickRipples', name: 'Gravitational click ripples', desc: 'Expanding spacetime ripple rings radiate outward when clicking a note or diving into a star system.', toggle: true },
  { key: 'dofBokeh', name: 'Depth of field (bokeh)', desc: 'Softly blur near-foreground and far-background planets like a cinematic telescope lens.', toggle: true },
  { key: 'dofStrength', name: 'Bokeh strength', desc: 'Intensity of the depth-of-field bokeh blur.', range: [10, 100, 5], unit: '%', when: ['dofBokeh', true] },
  { key: 'lensFlare', name: 'Anamorphic lens flare', desc: 'Cinematic soft bloom, horizontal anamorphic streak, and subtle lens ghosts from the central black hole.', toggle: true },
  { key: 'lensFlareIntensity', name: 'Lens flare intensity', desc: 'Brightness of the anamorphic lens flare and bloom.', range: [10, 150, 5], unit: '%', when: ['lensFlare', true] },
  { key: 'fgDust', name: 'Foreground cosmic dust', desc: 'Fine 3D cosmic dust drifting near the camera with parallax depth when rotating or zooming.', toggle: true },
  { key: 'fgDustOpacity', name: 'Cosmic dust opacity', desc: 'Visibility of the foreground 3D cosmic dust layer.', range: [10, 150, 5], unit: '%', when: ['fgDust', true] },
  { key: 'constellationMode', name: 'Constellation map mode', desc: 'Turn the entire sky into an astronomical star-chart with constellations for every folder/cluster, Greek star designations, and celestial grid.', toggle: true },
  { key: 'celestialGrid', name: 'Celestial coordinate grid', desc: 'Draw a 3D astronomical RA / Dec celestial sphere grid around the galaxy.', toggle: true, when: ['constellationMode', true] },
  { key: 'constellationLabels', name: 'Greek star & constellation names', desc: 'Label the brightest stars (α, β, γ…) and display constellation names for each cluster.', toggle: true, when: ['constellationMode', true] },
  { key: 'highlightMode', name: 'Galaxy highlight mode', desc: 'Scientific & utility colour overlays: Activity heatmap, Orphan notes, O-B-A-F-G-K-M stellar spectral classes, or Relativistic Doppler Blueshift/Redshift.', choice: [['off', 'Off'], ['heatmap', 'Activity heatmap'], ['orphans', 'Orphan notes'], ['spectral', 'Spectral O-B-A-F-G-K-M'], ['doppler', 'Doppler Blue/Redshift']] },
  { key: 'gravityWell', name: 'Spacetime gravity well', desc: 'Einstein General Relativity 3D spacetime curvature grid dipping down into the central black hole (and star systems) via V(r) ∝ -1/r.', toggle: true },
  { key: 'gravityDepth', name: 'Gravity well depth', desc: 'How deeply the spacetime grid curves downward at the black hole.', range: [20, 250, 10], unit: '%', when: ['gravityWell', true] },
  { key: 'gravityOpacity', name: 'Gravity grid opacity', desc: 'Visibility of the spacetime curvature grid lines.', range: [10, 150, 5], unit: '%', when: ['gravityWell', true] },
  { key: 'magnetosphere', name: 'Dipole magnetosphere', desc: '3D magnetic dipole field lines arching from north to south pole around the black hole with spiralling plasma particles.', toggle: true },
  { key: 'magnetosphereOpacity', name: 'Magnetosphere opacity', desc: 'Brightness of the 3D magnetic field lines and plasma streams.', range: [10, 150, 5], unit: '%', when: ['magnetosphere', true] },
  { key: 'keplerEcc', name: 'Kepler eccentricity (e)', desc: 'Turn circular orbits into true Keplerian ellipses (0% = circular). Planets accelerate at perihelion near the black hole and slow at aphelion (Kepler\'s 2nd Law).', range: [0, 65, 5], unit: '%' },
  { key: 'apsidalPrecession', name: 'Relativistic precession', desc: 'Rotate elliptical orbit axes over time like Mercury\'s rosette orbit (stronger closer to the black hole via Δφ ∝ 1 / a(1−e²)). Works when Kepler eccentricity > 0%.', toggle: true },
  { key: 'gravWaves', name: 'Gravitational waves (LIGO)', desc: 'Quadrupole spacetime ripples (h+, h× polarizations) radiating outward from the central black hole.', toggle: true },
  { key: 'rocheTidal', name: 'Roche limit & tidal stream', desc: 'Show the Roche tidal disruption boundary around the black hole with spaghettified plasma streams spiralling inward.', toggle: true },
  { key: 'darkMatterHalo', name: 'Dark matter NFW halo', desc: 'Outer NFW dark matter density shells and weak gravitational lensing shear ticks surrounding the galaxy.', toggle: true },
  { key: 'hawkingRays', name: 'Hawking radiation & cosmic rays', desc: 'Virtual particle pairs popping at the event horizon alongside Lorentz-curved high-energy cosmic ray tracks.', toggle: true },
  { key: 'hrDiagram', name: 'Hertzsprung–Russell HUD', desc: 'Live scientific H-R diagram of your vault (Spectral Class O–M vs Luminosity) that highlights the hovered or open note in real time.', toggle: true },
  { key: 'globeSize', name: 'Globe size', desc: 'How big the globe at the middle is. Past 100% the orbits move out to make room for it, so it never sits on your notes.', range: [50, 500, 10], unit: '%' },
  { key: 'ringSpacing', name: 'Ring spacing', desc: 'How far apart the orbits sit: 0 is tight, 10 the usual, 100 as wide as it goes.', range: [0, 100, 1] },
  { key: 'ringTilt', name: 'Ring tilt', desc: 'How steeply the orbit rings tilt. 100% is normal, 0% lays them flat.', range: [0, 400, 5], unit: '%' },
  { key: 'ringRandomTilt', name: 'Random ring tilt', desc: 'Give each orbit ring a randomized 3D tilt and orientation.', toggle: true },
  { act: 'shuffleRingTilt', name: 'Shuffle ring tilt', btn: 'Randomize', desc: 'Generate a new random 3D tilt layout for all orbit rings.' },
  { key: 'extraDisks', name: 'Accretion disks', desc: 'Number of extra accretion disk rings around the galaxy (0–6).', range: [0, 6, 1] },
  { key: 'diskGap', name: 'Black hole to disk gap', desc: 'Distance between the central black hole and the accretion disks.', range: [0, 250, 5], unit: '%' },
  { key: 'diskSpacing', name: 'Disk spacing', desc: 'How far apart the accretion disks sit from each other.', range: [20, 250, 5], unit: '%' },
  { key: 'diskOpacity', name: 'Disk opacity', desc: 'Visibility and brightness of the accretion disks and dust.', range: [10, 200, 5], unit: '%' },
  { key: 'diskThickness', name: 'Disk thickness', desc: 'Vertical thickness of the accretion disks and black hole disk.', range: [30, 250, 5], unit: '%' },
  { key: 'diskTilt', name: 'Disk tilt', desc: 'How steeply the accretion disks tilt. 0% lays them flat.', range: [0, 300, 5], unit: '%' },
  { key: 'diskRandomTilt', name: 'Random disk tilt', desc: 'Give each accretion disk a randomized 3D tilt and orientation.', toggle: true },
  { act: 'shuffleDiskTilt', name: 'Shuffle disk tilt', btn: 'Randomize', desc: 'Generate a new random 3D tilt layout for all accretion disks.' },
  { key: 'panelWidth', name: 'Cards width', desc: 'How wide the cards down the left are. Drag the column\'s right edge in the map; a double-click there puts it back.', range: [180, 480, 1], unit: 'px', hidden: true },
  { sec: 'Motion and rockets' },
  { key: 'spin', name: 'Master spin', desc: 'Master speed multiplier for the entire system. 0 holds everything still.', range: [0, 400, 10], unit: '%' },
  { key: 'orbitSpin', name: 'Orbit & star speed', desc: 'How fast the planets and stars orbit along their rings.', range: [0, 400, 10], unit: '%' },
  { key: 'beltSpin', name: 'Asteroid belt speed', desc: 'How fast the asteroid belts and dust rotate.', range: [0, 400, 10], unit: '%' },
  { key: 'blackHoleSpeed', name: 'Black hole swirl speed', desc: 'How fast the black hole accretion disk swirls.', range: [0, 400, 10], unit: '%' },
  { key: 'camSpin', name: 'Camera drift speed', desc: 'How fast the camera gently orbits around the system.', range: [0, 400, 10], unit: '%' },
  { key: 'starTwinkle', name: 'Star twinkle speed', desc: 'How fast the background stars shimmer.', range: [0, 300, 10], unit: '%' },
  { key: 'flyToNotes', name: 'Fly to notes', desc: 'Open a note, from a planet, search or a link, and the camera glides out to a wide look at the system, the way the tour does, with that planet clear of the note. Off, it just turns the map as before.', toggle: true, exp: true, hidden: PUBLIC },
  { key: 'rockets', name: 'Rocket boost', desc: 'A rocket flies to a note when it is made, moved or edited. On, there are a lot more of them: about one every 3 s while the vault is calm (one in 5 minutes when off), and three times as many while you work.', toggle: true },
  { key: 'rocketsPer5', name: 'Rockets per 5 s', desc: 'For videos: this many rockets leave every 5 seconds, whatever is going on. 0 is the usual rate.', range: [0, 20, 1], only: 'videoTools' },
  { key: 'intro', name: 'Opening', desc: 'The fly-in from the globe each time the map opens.', toggle: true, hidden: true },
  { sec: 'Map and folders' },
  { key: 'groupBy', name: 'Group by', desc: 'What each orbit holds: a folder, a tag, or a group of notes that link to each other (Links). Auto picks what suits your vault. G on the map goes to the next.', choice: [['auto', 'Auto'], ['folders', 'Folders'], ['tags', 'Tags'], ['clusters', 'Links']] },
  { key: 'exclude', name: 'Excluded folders', desc: 'Their notes stay off the map and out of the widgets. + folder picks one, its ✕ lets it back.', list: true },
  { key: 'planetFolders', name: 'Custom planet folders', desc: 'Pick any folder to turn it into a dedicated 3D planet with its child notes orbiting around it like a mini solar system. Click the planet to dive in.', list: true },
  { key: 'showVaultName', name: 'Show vault name', desc: 'Show the vault name and note/orbit count under the central black hole.', toggle: true },
  { key: 'hoverFocus', name: 'Focus note on hover', desc: 'Spotlight the hovered note and its linked neighbours while softly dimming unrelated notes so you never lose track.', toggle: true },
  { key: 'multiStar', name: 'Multi-star systems', desc: 'Turn large folders into their own orbiting star systems with subfolders on sub-orbits. Click any star to dive into that folder.', toggle: true },
  { key: 'multiStarMin', name: 'Min notes per system', desc: 'Minimum number of notes in a folder required to form a separate star system.', range: [5, 60, 1], when: ['multiStar', true] },
  { key: 'multiStarScale', name: 'Star system scale', desc: 'Overall scale of each star system and its central star.', range: [50, 200, 5], unit: '%', when: ['multiStar', true] },
  { key: 'multiStarStyle', name: 'Folder center style', desc: 'Visual style for large folder centers (Mini Black Hole with swirling 3D accretion disk, 3D Planet, or Glowing Star).', choice: [['blackhole', 'Mini Black Hole'], ['planet', '3D Planet'], ['star', 'Glowing Star'], ['mixed', 'Planet (custom) / Star (auto)']] },
  { key: 'hints', name: 'Key hints', desc: 'The line of keys and the motto along the bottom of the map. Off, the bottom is left clear; ? still lists every key.', toggle: true },
  { sec: 'Top bar' },
  { key: 'ringNames', name: 'Ring names', desc: 'Each orbit\'s name along its ring. Off, only a ring in focus shows its name. (RINGS in the top bar.)', toggle: true },
  { key: 'nearNames', name: 'Names near the mouse', desc: 'Every planet near the mouse shows its name, not just your most-read ones. (NAMES in the top bar.)', toggle: true },
  { act: 'look', name: 'Viewing spot', btn: 'View', desc: 'Everything but the system hidden, for a clean look. O does it too; O or Esc comes back. (VIEW in the top bar.)' },
  { act: 'tour', name: 'Tour', btn: 'Start', desc: 'The camera drifts round the system on its own. A does it too; any key or click ends it. (TOUR in the top bar.)' },
  { key: 'tourMode', name: 'Cinematic camera mode', desc: 'Camera path used during Tour mode.', choice: [['auto', 'Auto mix'], ['equator', 'Equator orbit'], ['spiral', 'Spiral glide'], ['closeup', 'Black hole close-up']] },
  { act: 'screenshot', name: 'Screenshot (PNG)', btn: 'Export PNG', desc: 'Save a clean high-res PNG of the galaxy with all UI hidden. (SHOT in the top bar.)' },
  { act: 'help', name: 'Keys and what you see', btn: 'Show', desc: 'Every key, and what the things on the map are. ? does it too. (? in the top bar.)' },
  { key: 'glow', name: 'Glow', desc: 'How much the planets shine.', range: [0, 200, 10], unit: '%', adv: 'Brightness' },
  { key: 'orbitBright', name: 'Orbit brightness', desc: 'How bright the orbit lines are. 100% is how they\'ve always been, 0 hides them; a focused orbit still shows in full.', range: [0, 100, 1], unit: '%', adv: 'Brightness' },
  { key: 'rim', name: 'Dark rim', desc: 'A faint shadow round the outside of the network, where the glow ends. (Not on Paper.)', range: [0, 200, 10], unit: '%', adv: 'Brightness' },
  { key: 'belt2', name: 'Second belt', desc: 'A wider, fainter asteroid belt far out, past the outer orbits.', toggle: true, adv: 'Orbit shape' },
  { key: 'stars', name: 'Star density', desc: 'How many stars the sky has.', range: [25, 200, 5], unit: '%', adv: 'Sky and black hole' },
  { key: 'novas', name: 'Supernovas', desc: 'Now and then a star goes off somewhere in view.', choice: [['normal', 'Normal'], ['rare', 'Rare'], ['off', 'Off']], adv: 'Sky and black hole' },
  { key: 'blackHoleEnabled', name: 'Central black hole', desc: 'Render the ray-marched Schwarzschild black hole at the center.', toggle: true, adv: 'Sky and black hole' },
  { key: 'blackHolePreset', name: 'Black hole preset', desc: 'Visual appearance of the central black hole.', choice: [['nebula', 'Cinematic'], ['golden', 'Golden'], ['physical', 'Physical'], ['aurora', 'Aurora'], ['crimson', 'Crimson'], ['amethyst', 'Amethyst'], ['abyssal', 'Abyssal']], adv: 'Sky and black hole' },
  { key: 'blackHoleScale', name: 'Black hole size', desc: 'Scale of the central black hole.', range: [50, 300, 10], unit: '%', adv: 'Sky and black hole' },
  { key: 'lensStrength', name: 'Gravitational lensing', desc: 'How strongly the black hole warps and bends the space background around it.', range: [0, 250, 10], unit: '%', adv: 'Sky and black hole' },
  { key: 'lensRim', name: 'Lensing aura / rim', desc: 'Glowing Einstein ring / gravitational halo around the black hole (0% = pure seamless warp).', range: [0, 200, 5], unit: '%', adv: 'Sky and black hole' },
  { key: 'lensRadius', name: 'Lensing field size', desc: 'Radius of the gravitational lensing sphere and halo.', range: [50, 200, 5], unit: '%', adv: 'Sky and black hole' },
  { key: 'lensColor', name: 'Lensing rim colour', desc: 'Colour of the gravitational lensing aura / rim.', choice: [['auto', 'Match black hole'], ['theme', 'Theme'], ['white', 'White'], ['gold', 'Gold'], ['ice', 'Ice blue'], ['violet', 'Violet'], ['crimson', 'Crimson'], ['emerald', 'Emerald'], ['cyan', 'Neon cyan'], ['rose', 'Rose'], ['custom', 'Custom']], adv: 'Sky and black hole' },
  { key: 'lensColorCustom', name: 'Custom lensing rim colour', desc: 'Custom hex colour for the gravitational lensing rim.', color: true, when: ['lensColor', 'custom'], adv: 'Sky and black hole' },
  { key: 'bhJets', name: 'Relativistic jets', desc: 'Intense quasar plasma jets blasting from both poles of the black hole.', toggle: true, adv: 'Sky and black hole' },
  { key: 'bhJetShape', name: 'Jet shape', desc: 'Visual structure of the relativistic polar jets.', choice: [['helix', 'Helical vortex'], ['beam', 'Relativistic beam'], ['quasar', 'Quasar plume']], adv: 'Sky and black hole' },
  { key: 'bhJetColor', name: 'Jet colour', desc: 'Colour of the relativistic polar jets.', choice: [['auto', 'Match black hole'], ['theme', 'Theme'], ['violet', 'Violet'], ['ice', 'Ice blue'], ['gold', 'Gold'], ['rose', 'Rose'], ['white', 'White'], ['emerald', 'Emerald'], ['crimson', 'Crimson'], ['amber', 'Amber'], ['magenta', 'Magenta'], ['teal', 'Teal'], ['lavender', 'Lavender'], ['sakura', 'Sakura'], ['silver', 'Silver'], ['copper', 'Copper'], ['neoncyan', 'Neon cyan'], ['custom', 'Custom']], adv: 'Sky and black hole' },
  { key: 'bhJetColorCustom', name: 'Custom jet colour', desc: 'Custom hex colour for the relativistic jets.', color: true, when: ['bhJetColor', 'custom'], adv: 'Sky and black hole' },
  { key: 'bhJetIntensity', name: 'Jet intensity', desc: 'Brightness of the relativistic polar jets.', range: [20, 200, 10], unit: '%', adv: 'Sky and black hole' },
  { key: 'bhJetLength', name: 'Jet length', desc: 'How far the relativistic jets extend into space.', range: [30, 300, 10], unit: '%', adv: 'Sky and black hole' },
  { key: 'bhJetWidth', name: 'Jet width', desc: 'Core thickness and overall width of the jets.', range: [30, 250, 10], unit: '%', adv: 'Sky and black hole' },
  { key: 'bhJetSpread', name: 'Jet flare angle', desc: 'How wide the outer plasma cone flares out (low = narrow beam, high = wide plume).', range: [20, 250, 10], unit: '%', adv: 'Sky and black hole' },
  { key: 'bhJetSpeed', name: 'Jet speed', desc: 'How fast the plasma streaks and shockwaves blast outward.', range: [0, 400, 10], unit: '%', adv: 'Sky and black hole' },
  { key: 'nebulaIntensity', name: 'Background nebula', desc: 'Intensity of the procedural Milky Way / cosmic nebula clouds in the sky.', range: [0, 200, 10], unit: '%', adv: 'Sky and black hole' },
  { key: 'hubPulse', name: 'Hub planet pulse', desc: 'Give highly-linked hub notes a soft breathing halo ring.', toggle: true, adv: 'Sky and black hole' },
  { key: 'beaming', name: 'Doppler beaming', desc: 'Relativistic brightness asymmetry of the accretion disk.', range: [0, 150, 5], unit: '%', adv: 'Sky and black hole' },
  { key: 'exposure', name: 'Exposure', desc: 'Overall brightness exposure of the black hole and sky.', range: [40, 200, 5], unit: '%', adv: 'Sky and black hole' },
  { key: 'blackHole', name: 'Side black hole', desc: 'A black hole by the system that deleted notes fall into (click it to see what it took), and about once a day a second one drifting across the sky. Off: neither.', toggle: true, adv: 'Sky and black hole' },
  { key: 'tourIdle', name: 'Tour when idle', desc: 'After this long with no mouse or keys while another window is in front of Obsidian, the map starts its tour by itself, like a screensaver. A starts it any time; any key or click ends it (moving the mouse does not).', choice: [['off', 'Off'], ['1', '1 minute'], ['2', '2 minutes'], ['5', '5 minutes'], ['10', '10 minutes']], adv: 'Idle tour' },
  { key: 'openLoops', name: 'Open notes', desc: 'Notes with unchecked tasks (- [ ]) glow softly. The three you left mid-task most recently glow brighter and sit in the Open notes strip under the top bar: click one to jump back in at its first open task, hold its ✕ to drop one you won\'t get to. Tick the boxes off and the glow goes.', toggle: true, adv: 'Work notes' },
  { key: 'comets', name: 'Due date notes', desc: 'Notes with a due date are listed bottom right, the soonest first, coloured by how close: rose late, orange today, amber this week, pale gold later. Give the note due: 2026-11-03 in its properties, or a task line 📅 2026-11-03 or [due:: 2026-11-03]. Ticked tasks, and notes with done: true or status: done, drop out. Click a row to open its note.', toggle: true, adv: 'Work notes' },
  { key: 'twoNotes', name: 'Two notes at once', desc: 'Open a second note and the first stays up beside it on the left (as it was when you opened the next one), the new one in the main box on its right. ⇄ on the left one swaps them, ✕ lets it go; a third note takes the left one\'s place, and a link inside the left note opens in the main box. Needs a wide window (about 1,200 px with the cards tucked, 1,450 with them out); on a narrower one it is one note at a time as ever. Off: one note at a time.', toggle: true, adv: 'Work notes', hidden: PUBLIC },
  { key: 'quality', name: 'Quality', desc: 'How sharp the map is drawn. Balanced: sharp, easing off by itself if frames run slow. High: always sharp, the most work for the graphics card. Low: the lightest, a little softer and at 30 frames a second. Every quality slows to 30 while Obsidian isn\'t the window in front.', choice: [['balanced', 'Balanced'], ['high', 'High'], ['low', 'Low']], adv: 'Performance' },
  { act: 'resetAll', name: 'Reset all settings', btn: 'Reset all', desc: 'Restore every plugin setting back to its default value.', adv: 'Performance' },
];
const SETTINGS_TABS = ['General', 'Advanced'];
const settingsOn = (tab) => {
  if (tab !== 'Advanced') {
    const all = SETTINGS.filter((o) => !o.adv), filled = (i) => { for (let j = i + 1; j < all.length && !all[j].sec; j++) if (!all[j].hidden) return true; return false; };
    return all.filter((o, i) => !o.sec || filled(i));
  }
  const out = [];
  for (const sec of new Set(SETTINGS.filter((o) => o.adv).map((o) => o.adv))) out.push({ sec }, ...SETTINGS.filter((o) => o.adv === sec));
  return out;
};
const snapNice = (o, x) => {
  const [lo, hi, st] = o.range;
  if (st !== 1 || hi - lo < 150) return x;
  const n = Math.round(x / 25) * 25;
  return Math.abs(x - n) <= 3 && n >= lo && n <= hi ? n : x;
};
const settingsFilter = (F, q) => {
  const words = String(q || '').toLowerCase().split(/\s+/).filter(Boolean);
  let n = 0;
  for (const f of F) {
    if (f.kind !== 'row') continue;
    if (!f.hay) f.hay = [f.o.name, f.o.desc, f.o.key, f.sec, f.tab, f.o.exp ? 'experimental' : '', ...(f.o.choice || []).map((c) => c[1])].join(' ').toLowerCase();
    f.on = words.every((w) => f.hay.includes(w));
    if (f.el) f.el.classList.toggle('rn-hidden', !f.on);
    if (f.on) n++;
  }
  for (let i = 0; i < F.length; i++) {
    const f = F[i];
    if (f.kind === 'row') continue;
    let any = false;
    for (let j = i + 1; j < F.length; j++) { const k = F[j].kind; if (k === 'div' || (f.kind === 'sec' && k === 'sec')) break; if (k === 'row' && F[j].on) { any = true; break; } }
    if (f.el) f.el.classList.toggle('rn-hidden', !any);
  }
  return n;
};
const settingsFindBox = (inp, F, none) => {
  inp.type = 'search'; inp.placeholder = 'Search settings'; inp.spellcheck = false;
  const go = () => { const n = settingsFilter(F, inp.value); if (none) none.classList.toggle('rn-hidden', n > 0); };
  inp.addEventListener('input', go);
  inp.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && !inp.value) return;
    e.stopPropagation();
    if (e.key === 'Escape') { e.preventDefault(); inp.value = ''; go(); }
  });
  return go;
};
const EDIT_INLINE = /(`[^`\n]+`)|(\[\[[^\]\n]+\]\])|(!?\[[^\]\n]*\]\([^)\n]*\))|(\*\*[^*\n]+\*\*|__[^_\n]+__)|(==[^=\n]+==)|((?<![^\s(])#[^\s#.,;:!?()[\]{}'"`]+)/g;
const editRuns = (text) => {
  const out = [], put = (c, s) => { if (s) out.push([c, s]); };
  const inline = (s, base) => {
    let at = 0; EDIT_INLINE.lastIndex = 0;
    for (let m; (m = EDIT_INLINE.exec(s));) {
      const t = m[0], k = t[0] === '!' ? 2 : 1;
      put(base, s.slice(at, m.index)); at = m.index + t.length;
      if (m[1]) put('cd', t);
      else if (m[2]) { put('m', '[['); put('ln', t.slice(2, -2)); put('m', ']]'); }
      else if (m[3]) { const e = t.indexOf(']('); put('m', t.slice(0, k)); put('ln', t.slice(k, e)); put('m', t.slice(e)); }
      else if (m[4]) { put('m', t.slice(0, 2)); put('b', t.slice(2, -2)); put('m', t.slice(-2)); }
      else put(m[5] ? 'hl' : 'tg', t);
    }
    put(base, s.slice(at));
  };
  const lines = String(text).split('\n');
  let fm = lines[0] === '---', code = false, m;
  lines.forEach((ln, i) => {
    if (i) put('', '\n');
    if (fm) { put('fm', ln); if (i && ln === '---') fm = false; return; }
    if (/^\s*(```|~~~)/.test(ln)) { code = !code; put('cd', ln); return; }
    if (code) return put('cd', ln);
    if ((m = /^(#{1,6})(\s.*|)$/.exec(ln))) { put('m', m[1]); inline(m[2], `h${Math.min(3, m[1].length)}`); return; }
    if ((m = /^(\s*>+\s?)(.*)$/.exec(ln))) { put('m', m[1]); inline(m[2], 'q'); return; }
    if ((m = /^(\s*)([-*+]|\d+[.)])(\s+(?:\[.\]\s)?)(.*)$/.exec(ln))) { put('', m[1]); put('li', m[2]); put('m', m[3]); inline(m[4], ''); return; }
    inline(ln, '');
  });
  return out;
};
const BOX_MIN_W = 400, BOX_EDGE = 0.64;
const BOX_EDGE2 = 0.74, PIN_GAP = 10;
function bootMark(el, vig, name) {
  const mk = (cls, at) => { const d = at.appendChild(document.createElement('div')); d.className = cls; return d; };
  const B = mk('rn-boot', el), W = el.clientWidth || 1200, H = el.clientHeight || 800;
  B.style.setProperty('--rn-boot-bg', `rgb(${vig.join(', ')})`);
  const sky = mk('rn-boot-sky', B);
  let s = 7; const r = () => (s = (s * 16807) % 2147483647) / 2147483647;
  for (let g = 0; g < 3; g++) {
    const list = [];
    for (let i = 0; i < 24; i++) list.push(`${Math.round((r() - 0.5) * W)}px ${Math.round((r() - 0.5) * H)}px 0 ${r() < 0.15 ? 0.5 : 0}px rgba(232, 230, 225, ${(0.16 + r() * 0.4).toFixed(2)})`);
    mk(`rn-boot-stars s${g}`, sky).style.setProperty('box-shadow', list.join(', '));
  }
  const scene = mk('rn-boot-scene', B), plane = mk('rn-boot-plane', scene);
  for (let i = 1; i <= 3; i++) { mk(`rn-boot-path p${i}`, plane); mk(`rn-boot-ring r${i}`, plane); }
  mk('rn-boot-core', scene);
  mk('rn-boot-name', B).textContent = name;
  return B;
}
const settingOf = (S, key) => {
  const o = SETTINGS.find((x) => x.key === key), v = S ? S[key] : undefined, d = DEFAULTS[key];
  if (!o) return v === undefined ? d : v;
  if (o.range) return Number.isFinite(+v) && v !== null && v !== '' ? Math.max(o.range[0], Math.min(o.range[1], +v)) : d;
  if (o.choice) return o.choice.some((c) => c[0] === v) ? v : d;
  if (o.toggle) return typeof v === 'boolean' ? v : d;
  if (o.color) return typeof v === 'string' && /^#[0-9a-f]{6}$/i.test(v) ? v : d;
  if (o.list) return Array.isArray(v) ? v.filter((x) => typeof x === 'string') : typeof v === 'string' ? v.split('\n') : d;
  return v === undefined ? d : v;
};
const pctOf = (s) => (s <= 10 ? 70 + 3 * s : s <= 50 ? 100 + 7.5 * (s - 10) : 400 + 12 * (s - 50));
const spcSize = (p) => (p <= 100 ? (p - 70) / 3 : p <= 400 ? 10 + (p - 100) / 7.5 : 50 + (p - 400) / 12);
const OLD_DEFAULTS = { log: false, groupBy: 'auto', theme: 'deep', darkness: 50, ringSpacing: 10, stars: 100, glow: 100, spin: 100, intro: true, quality: 'balanced', novas: 'normal', blackHole: true, exclude: [],
  ringNames: true, nearNames: false, rockets: false, rocketsPer5: 0, belt2: true, planetSize: 100, globeSize: 250, links: 5, ringTilt: 100, planetColors: 'sand', tourIdle: 'off',
  panelWidth: 220, openLoops: true, comets: true, flyToNotes: true, ambient: 100, rim: 100, orbitBright: 100, hints: true, twoNotes: false };
const SETTINGS_V = 10, MIGRATIONS = [[2, (S) => { delete S.ringTilt; }], [3, (S) => { if (S.planetColors === 'orbits') S.planetColors = 'halloween'; }],
  [4, (S) => { if (S.colorBy === 'age') S.planetColors = 'age'; delete S.colorBy; delete S.colorProp; delete S.sizeBy; }],
  [5, (S) => { if (S.quality === 'auto') S.quality = 'balanced'; }],
  [6, (S, from) => { if (from < 5) { if (!('ambient' in S)) S.ambient = 0; if (!('rim' in S)) S.rim = 0; } }],
  [7, (S) => { const p = S.ringSpacing; if (p !== null && p !== '' && Number.isFinite(+p)) S.ringSpacing = Math.max(0, Math.min(100, Math.round(spcSize(+p) * 100) / 100)); }],
  [8, (S) => { if (+S.globeSize === 100) S.globeSize = 160; }],
  [9, (S) => { if (+S.globeSize === 160) S.globeSize = 250; }],
  [10, (S) => { for (const k in OLD_DEFAULTS) if (!(k in S)) S[k] = Array.isArray(OLD_DEFAULTS[k]) ? [] : OLD_DEFAULTS[k]; if (!('welcomed' in S)) S.welcomed = true; }]];
function migrateSettings(S) {
  const from = Number.isFinite(+S.settingsV) ? +S.settingsV : 0;
  if (from >= SETTINGS_V) return false;
  for (const [to, step] of MIGRATIONS) if (from < to) { try { step(S, from); } catch {   } }
  S.settingsV = SETTINGS_V;
  return true;
}
const excludeList = (S) => settingOf(S, 'exclude').map((s) => s.trim().replace(/\\/g, '/').replace(/^\/+|\/+$/g, '')).filter(Boolean).map((s) => `${s}/`);
const LAPSE_MS = 24000;
const GUIDE_V = 1;
const NEWS_STEPS = [
  ['The map is easier to handle', 'Planets are **easier to click**, and hovering one slows only its own ring. They sit a little off the ring line, and **ring spacing** in the settings now runs 0–100. The **globe** is bigger by default, and **Orbit brightness** is a new setting.'],
  ['A calmer opening, less power', 'The opening is a smooth **5.5 s** fade-in, with no rubberband after a hitch. **Low** and **Balanced** use less power: they ease off when nothing moves or when Obsidian isn\'t in front. **High** is as it was. The rocket trail no longer lags.'],
  ['Search, the ? sheet, the settings', '**/** search is reworked, with a peek panel. **?** has four tabs now, and the settings are grouped **General** and **Advanced**, with a search box. The top bar buttons (**RINGS**, **NAMES**, **VIEW**, **TOUR**, **?**) are separate settings, and the key hints have a quiet **HIDE**.'],
  ['Cards and notes', 'A new **Chart** card: the **+** menu, "A chart from a note…". **Double-click** a card row, or an active note\'s card, to open that note. In edit mode **›** / **‹** brings the side cards back beside the editor, and edit conflicts merge. **Supernovas** show up more often.'],
  ['Your settings stay', 'Updating keeps **all your settings** as they were. **How to use** in the command palette shows the full guide whenever you want it.'],
];
const WELCOME_MS = 1200, WELCOME_RETRY_MS = 3000;
const WELCOME_STEPS = [
  ['Your vault as a star system', 'Every **planet** is a note and every **orbit** a folder (or a tag, or a group of notes that link to each other). The lines are links, and the **globe** in the middle is your home note.'],
  ['Moving around', '**Drag** to turn it, the **wheel** to zoom, **double-click** to come back to the start. **O** leaves only the sky and the system on screen, **A** sets off a slow tour.'],
  ['Reading a note', '**Click** a planet and its note opens here, in a box on the map: **✎ EDIT** to write in it, **OPEN ↗** for a tab of its own. **/** searches your notes, **Esc** steps back.'],
  ['Settings, and this again', '**⚙** at the top right has the settings (they are in Obsidian\'s Settings too, under Rho Network). **?** lists every key and what you see in the sky, and **How to use** in the command palette shows these steps again.'],
];
const helpSheet = (keys = []) => [
  ['Moving and reading', [
    ['Drag', 'turn the system'], ['Wheel', 'zoom in and out'], ['Double-click', 'back to where it started'],
    ['Click a planet', 'its note opens in a box on the map'], ['Click the globe', 'your home note'],
    ['Click an orbit', 'lights it up; click its name again to go inside'], ['/', 'search names and what notes say'],
    ['Esc', 'back a step: a note, a panel, an orbit'], ['Hold on empty sky', 'a star of your own'],
  ]],
  ['Keys', [
    ['O', 'viewing spot: only the sky and the system'], ['A', 'tour: the camera drifts by itself'], ['T', 'time-lapse: notes appear in the order you made them'],
    ['G', 'group the orbits another way'], ['Enter · Backspace', 'into the lit orbit, and back out'], ...keys, ['?', 'this sheet'],
  ]],
  ['What you see', [
    ['Planets', 'notes; the more links, the bigger'], ['Orbits', 'folders, tags or linked groups (Group by)'], ['Lines', 'links between notes'],
    ['Rockets', 'a note was made, moved or edited'], ['Glowing planets', 'notes with unticked tasks'], ['Black hole', 'deleted notes fall in: click it to see them'],
    ['Supernovas', 'a star going off, now and then'], ['Halos and moons', 'other plugins pointing things out'],
  ]],
  ['What it can do', [
    ['✎ EDIT', 'write in the note right on the map'], ['Cards', 'recent edits, activity, tasks, stats: + adds one, right-click for its menu'],
    ['Open notes', 'the strip under the top bar: notes left mid-task'], ['Due dates', 'notes with a due date, listed bottom right'],
    ['⚙', 'settings, also in Obsidian\'s Settings'],
  ]],
];
const richText = (el, text) => { String(text).split('**').forEach((part, i) => { if (part) el.appendChild(document.createElement(i % 2 ? 'b' : 'span')).textContent = part; }); return el; };
const C = { bg: '#040405', text: '#e9e6df', text2: '#b9b6ae', muted: '#85878b', faint: '#55585e', mint: '#8fd9b6', salmon: '#e88b7a', sand: '#efe0b0', lilac: '#b8a8f0', sky: '#9cc8f0' };
const rgba = (hex, a) => { const n = parseInt(hex.slice(1), 16); return `rgba(${n >> 16},${(n >> 8) & 255},${n & 255},${Math.max(0, Math.min(1, a))})`; };
const stepOf = (a) => Math.max(0, Math.min(63, Math.round(-8 * Math.log2(a))));
const fillSteps = (ctx, S, col) => {
  ctx.fillStyle = col;
  for (let k = 0; k < S.length; k++) {
    const L = S[k]; if (!L.length) continue;
    ctx.globalAlpha = 2 ** (-k / 8);
    for (let i = 0; i < L.length; i += 3) ctx.fillRect(L[i], L[i + 1], L[i + 2], L[i + 2]);
  }
  ctx.globalAlpha = 1;
};
const hhmm = (t) => new Date(t).toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' });
const ago = (t) => {
  const now = new Date(), d = new Date(t), m = (now - d) / 60000, day = (x) => new Date(x.getFullYear(), x.getMonth(), x.getDate()).getTime();
  const days = Math.round((day(now) - day(d)) / 86400000);
  if (m < 1) return 'JUST NOW';
  if (m < 60) return `${Math.floor(m)} MIN AGO`;
  if (days === 0) return `TODAY ${hhmm(t)}`;
  if (days === 1) return `YESTERDAY ${hhmm(t)}`;
  if (days < 7) return `${days} DAYS AGO`;
  return `${d.getDate()} ${'JAN FEB MAR APR MAY JUN JUL AUG SEP OCT NOV DEC'.split(' ')[d.getMonth()]}${d.getFullYear() === now.getFullYear() ? '' : ' ' + d.getFullYear()}`;
};
const firstLineOf = (s, name = '') => {
  let t = String(s || '').replace(/^﻿/, '').replace(/\r/g, '');
  if (t.startsWith('---')) { const e = t.indexOf('\n---', 3); if (e > 0) t = t.slice(t.indexOf('\n', e + 1) + 1 || t.length); }
  let fence = false;
  for (const raw of t.split('\n')) {
    if (/^\s*(```|~~~)/.test(raw) || /^\s*%%\s*$/.test(raw)) { fence = !fence; continue; }
    if (fence || /^\s*%%/.test(raw)) continue;
    const line = raw.replace(/^\s*(>\s*)*(\[![^\]]*\][+-]?\s*)?/, '').replace(/^#{1,6}\s+/, '').replace(/^([-*+]|\d+[.)])\s+(\[.\]\s+)?/, '')
      .replace(/!?\[\[([^\]|]*\|)?([^\]]*)\]\]/g, '$2').replace(/!?\[([^\]]*)\]\([^)]*\)/g, '$1')
      .replace(/(\*\*|__|\*|`|~~|==)/g, '').replace(/<[^>]+>/g, '').replace(/\s+/g, ' ').trim();
    if (!/[\p{L}\p{N}]/u.test(line) || line.toLowerCase() === String(name).toLowerCase()) continue;
    return line.length > 150 ? line.slice(0, 148).replace(/\s+\S*$/, '') + '…' : line;
  }
  return '(empty)';
};
const mixHex = (a, b, k) => {
  const x = parseInt(a.slice(1), 16), y = parseInt(b.slice(1), 16), ch = (s) => Math.round(((x >> s) & 255) * (1 - k) + ((y >> s) & 255) * k);
  return '#' + ((ch(16) << 16) | (ch(8) << 8) | ch(0)).toString(16).padStart(6, '0');
};
const TAU = Math.PI * 2;
const DISC_COV = `
float discCov(vec2 f, vec2 c, float s) {
  if (s >= 3.0) return clamp(s + 0.5 - length(f - c), 0.0, 1.0);
  float v = 0.0;
  for (int i = 0; i < 4; i++) for (int j = 0; j < 4; j++) v += clamp((s - length(f + (vec2(float(i), float(j)) - 1.5) * 0.25 - c)) * 4.0 + 0.5, 0.0, 1.0);
  return v * 0.0625;
}`;
const BELT_VS = `#version 300 es
in vec2 q; in vec4 a; in float k;
uniform vec2 S; uniform vec3 P[6];
out vec4 vb; out vec4 vc; flat out float vr;
void main() {
  float rd = mod(k, 2.0), s = a.z;
  vec2 lo = a.xy - s * rd, hi = a.xy + s;
  vec2 p = mix(floor(lo) - 1.0, ceil(hi) + 1.0, q);
  vb = vec4(lo, hi); vr = rd; vc = vec4(P[int(k * 0.5)] * a.w, a.w);
  gl_Position = vec4(p.x / S.x * 2.0 - 1.0, 1.0 - p.y / S.y * 2.0, 0.0, 1.0);
}`;
const BELT_FS = `#version 300 es
precision highp float;
in vec4 vb; in vec4 vc; flat in float vr;
uniform vec2 S;
out vec4 o;${DISC_COV}
void main() {
  vec2 f = vec2(gl_FragCoord.x, S.y - gl_FragCoord.y);
  float cov;
  if (vr > 0.5) cov = discCov(f, (vb.xy + vb.zw) * 0.5, (vb.z - vb.x) * 0.5);
  else { vec2 e = max(min(f + 0.5, vb.zw) - max(f - 0.5, vb.xy), 0.0); cov = e.x * e.y; }
  if (cov <= 0.0) discard;
  o = vc * cov;
}`;
const BELT_VS2 = `#version 300 es
precision highp float;
in vec2 q; in float ph; in vec3 o1; in vec4 o2; in vec4 o3; in float cl;
uniform vec2 S; uniform vec3 P[6]; uniform vec4 U[10];
out vec4 vb; out vec4 vc; flat out float vr;
void main() {
  float R = U[2].z, th = ph + o1.x * U[0].x, ca = cos(th), sa = sin(th);
  float rr = (o1.y + U[2].w) * (1.0 + o1.z * (ca * o2.x - sa * o2.y)) * R;
  float yy = (o2.z + o2.w * (sa * o2.x - ca * o2.y)) * R * U[0].w, x0 = ca * rr, z0r = sa * rr;
  float y = yy * U[1].x - z0r * U[1].y, zt = yy * U[1].y + z0r * U[1].x;
  float xr = x0 * U[0].y + zt * U[0].z, z = -x0 * U[0].z + zt * U[0].y;
  vec2 pp; float near, scw = 1.0; bool behind = false;
  if (U[9].y > 0.5) {   // free look: from the eye, rolled, exactly fastF's sums; a rock behind the eye is gone, a near one bigger
    float xe = xr - U[7].x, ye = y - U[7].y, ze = z - U[7].z;
    float xa = xe * U[3].x + ze * U[3].y, zb = -xe * U[3].y + ze * U[3].x;
    float yb = ye * U[3].z - zb * U[3].w, dz = ye * U[3].w + zb * U[3].z;
    float sf = U[7].w / max(dz, 0.001);
    behind = dz < U[8].z;
    pp = vec2(U[2].x + (xa * U[8].x - yb * U[8].y) * sf, U[2].y + (xa * U[8].y + yb * U[8].x) * sf);
    near = clamp(1.0 - (dz - U[8].w + U[4].x) / (2.0 * U[4].x), 0.0, 1.0);
    scw = 1.0 + (clamp(sf / U[1].w, 0.6, 4.0) - 1.0) * U[9].x;
  } else {
    float x1 = xr * U[3].x + z * U[3].y, z1 = -xr * U[3].y + z * U[3].x;
    float y2 = y * U[3].z - z1 * U[3].w, z2 = y * U[3].w + z1 * U[3].z;
    float s = (U[1].z / (U[1].z + z2)) * U[1].w;
    pp = vec2(U[2].x + x1 * s, U[2].y + y2 * s);
    near = clamp(1.0 - (z2 + U[4].x) / (2.0 * U[4].x), 0.0, 1.0);
  }
  float vis = (U[4].y * o3.y - o3.z + 0.085) / 0.25;
  float lv = min(9.0, floor(10.0 * min(1.0, o3.x * U[4].z * (0.7 + 0.4 * o3.y) * min(1.0, vis) * (U[4].w + (1.0 - U[4].w) * near))));   // (dev.17: the far side's floor, 0.45, was fixed)
  float al0 = (lv + 0.5) / 10.0, al = (U[5].x > 0.5 ? U[5].y + (1.0 - U[5].y) * al0 : al0) * U[6].w;
  float tone = floor((cl + 0.5) / 3.0), big = cl - tone * 3.0;
  float z0 = (big > 1.5 ? U[5].w * 1.35 : big > 0.5 ? U[5].w * 0.92 : U[5].z) * o3.w * (0.84 + 0.28 * near) * (big > 0.5 ? scw : min(scw, 1.5));
  bool rk = big > 0.5;
  vec2 cc = rk ? pp : pp + z0 * 0.5;
  float rad = rk ? z0 : z0 * 0.564, a = al, slot = tone < 0.5 ? 2.0 : tone < 1.5 ? 3.0 : 5.0;
  if (U[6].x > 0.5) { rad += U[6].y; a = 0.85 * al; slot = 4.0; }
  float dp = U[6].z;
  vec2 lo = (cc - rad) * dp, hi = (cc + rad) * dp;
  vec2 p = mix(floor(lo) - 1.0, ceil(hi) + 1.0, q);
  vb = vec4(lo, hi); vr = 1.0; vc = vec4(P[int(slot)] * a, a);
  vec2 wh = S / dp;
  bool gone = vis <= 0.0 || behind || pp.x < -4.0 || pp.y < -4.0 || pp.x > wh.x + 4.0 || pp.y > wh.y + 4.0;
  gl_Position = gone ? vec4(2.0, 2.0, 2.0, 1.0) : vec4(p.x / S.x * 2.0 - 1.0, 1.0 - p.y / S.y * 2.0, 0.0, 1.0);
}`;
const DOT_VS = `#version 300 es
in vec2 q; in vec4 a; in vec4 c; in float w;
uniform vec2 S;
flat out vec4 va; flat out vec4 vc; flat out float vw;
void main() {
  float s = a.z, k = a.w;
  vec2 lo, hi;
  if (k > 3.5) { lo = a.xy; hi = a.xy + s; }
  else if (k > 2.5) { lo = a.xy - 1.0; hi = a.xy + s + 1.0; }
  else { float e = s + (k < 0.5 ? 0.0 : w + 1.0); lo = a.xy - e; hi = a.xy + e; }
  vec2 p = mix(lo, hi, q);
  va = a; vc = c; vw = w;
  gl_Position = vec4(p.x / S.x * 2.0 - 1.0, 1.0 - p.y / S.y * 2.0, 0.0, 1.0);
}`;
const DOT_FS = `#version 300 es
precision highp float;
flat in vec4 va; flat in vec4 vc; flat in float vw;
uniform vec2 S; uniform sampler2D T; uniform sampler2D U;
out vec4 o;${DISC_COV}
void main() {
  vec2 f = vec2(gl_FragCoord.x, S.y - gl_FragCoord.y);
  float s = va.z, k = va.w, cov;
  if (k > 3.5) cov = texelFetch(U, ivec2(gl_FragCoord.xy), 0).r;
  else if (k < 0.5) cov = texture(T, (f - va.xy + s) / (2.0 * s)).a;
  else if (k < 1.5) cov = discCov(f, va.xy, s);
  else if (k < 2.5) { float d = length(f - va.xy); cov = clamp(s + vw + 0.5 - d, 0.0, 1.0) * clamp(d - s + vw + 0.5, 0.0, 1.0); }
  else { vec2 e = max(min(f + 0.5, va.xy + s) - max(f - 0.5, va.xy), 0.0); cov = e.x * e.y; }
  if (cov <= 0.0) discard;
  o = vec4(vc.rgb, 1.0) * (vc.a * cov);
}`;
const hex3 =(h) => (/^#[0-9a-f]{6}$/i.test(h) ? ((n) => [(n >> 16) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255])(parseInt(h.slice(1), 16)) : null);
const SHIFT = 300, SHIFT_UP = 25;
const CG_WHOLE = false;
const CG_FOOT = 0.8;
const FADE_STOPS = [[0, 1], [0.3, 0.55], [1, 0.16]], FADE_MAX = 120;
const SKY_PX = 90;
const SKY_STEPS = 3, SKY_MS = 6, SKY_FADE_MS = 1200, SKY_SLICE = 1500;
const SPIN = 0.000066;
const RING_SPIN = [0.5, 0.9, -1.7, 0.35, 1.3, -2.1, 0.7, -1.5, 1.1, 0.2];
const BELT_SPIN = -1.6;
const BELT1_BAND = 5400, BELT1_SKIRT = 4700, RING_GAIN = 5.2, LAND_GAIN = RING_GAIN / 1.3;
const BELT_INK = [4, 6, 10], BELT_DARK = '#8f8170';
const BELT_A = 0.8;
const BELT_NEAR = { size: 0.15, light: 0.2, more: 0.25, far: 0.15, tilt: 0.6 }, BELT_GREY = '#c9bb9f';
function beltNear(zoom, land, pitch, ink) {
  if (ink || !(land > 0) || !(zoom > 0)) return 0;
  const ss = (a, b, x) => { const k = Math.max(0, Math.min(1, (x - a) / (b - a))); return k * k * (3 - 2 * k); };
  const lz = Math.log2(zoom / land), cb = ss(0, 1, lz), tb = (1 - ss(0.12, 0.3, Math.abs(pitch))) * ss(-1.5, -0.5, lz);
  return 1 - (1 - cb) * (1 - BELT_NEAR.tilt * tb);
}
const HAZE_VS = `#version 300 es
in vec2 q; in vec4 a; in vec4 b;
uniform vec2 S;
flat out vec4 va; flat out vec4 vb;
void main() {
  vec2 p = a.xy + (q * 2.0 - 1.0) * a.zw;
  va = a; vb = b;
  gl_Position = vec4(p.x / S.x * 2.0 - 1.0, 1.0 - p.y / S.y * 2.0, 0.0, 1.0);
}`;
const HAZE_FS = `#version 300 es
precision highp float;
flat in vec4 va; flat in vec4 vb;
uniform vec2 S; uniform vec3 P;
out vec4 o;
void main() {
  vec2 d = vec2(gl_FragCoord.x, S.y - gl_FragCoord.y) - va.xy;
  float m = vb.x * d.x * d.x + 2.0 * vb.y * d.x * d.y + vb.z * d.y * d.y;
  if (m >= 9.0) discard;
  float a = vb.w * exp(-0.5 * m) * (1.0 - m / 9.0);
  o = vec4(P * a, a);
}`;
const BELT_HAZE = { a: 0.05, col: '#b4a17c', n1: 130, n2: 170 };
function makeHaze(belt, n) {
  const R = rng(0x6a2e + Math.round(belt.c * 1000)), B = () => (R() + R() + R() - 1.5) / 1.5, out = [];
  for (let k = 0; out.length < n && k < n * 8; k++) {
    const a0 = R() * TAU, r = belt.c + B() * 0.15, d = belt.D[((a0 + (r - belt.c) * 1.4) * (1024 / TAU)) & 1023];
    if (R() > d * d) continue;
    out.push({ a0, r, y: B() * 0.02, w: belt.wm * Math.pow(r / belt.c, -1.5), lt: (0.05 + 0.11 * R()) * r, lr: 0.025 + 0.035 * R(), lv: 0.01 + 0.012 * R(), al: (0.35 + 0.65 * R() * R()) * d });
  }
  return out;
}
const NEBULA_MS = 20 * 60000;
const DISPERSE_MS = 8 * 60000;
const VISIT_GAP = 18 * 3600000, VISIT_SPREAD = 12 * 3600000;
const DUST_MS = 24 * 3600000, DUST_MAX = 3, DUST_A = 0.05;
const WAVE_DELAY = 9000, WAVE_SPEED = 0.35;
const GRAVE = 'rn:graveyard';
const BAND_TILT = -0.49;
const BAND_W = 0.14;
const holeSize = (dead) => Math.min(23, Math.round(10 + 0.22 * dead));
const holePull = (dead) => Math.min(22, Math.round(5 + 0.3 * dead));
const HOLE_RO = 4.6, HOLE_SQ = 0.22, HOLE_TILT = -0.28, HOLE_DIM = 0.5;
const METEOR_HOT = '#e6f1ff', METEOR_MID = '#8fbaff', METEOR_COOL = '#4b78dc', METEOR_GLOW = '#79a6f5';
const ROCKET_MIN = 900, ROCKET_MAX = 3200, ROCKET_LAG = 0.2, TYPED_MS = 5000, ROCKET_VOLLEY = 5, SYNC_ROCKETS = 16;
const ROCKET_CAP = 44;
const FLOOD_N = 10, FLOOD_MS = 2000, FLOOD_QUIET = 1600, WAVE_MS = 3600, WAVE_N = 900, MASS_N = 8, HOLD_MS = 500, MOVE_MS = 2000;
const ROGUE_N = 0;
const AMB_IDLE = 0.003, AMB_BUSY = 0.7, WORK_TAU = 75000, WORK_FULL = 1.6, AMB_MAX = 12, ROCKETS_IDLE = 100, ROCKETS_BUSY = 3, ROCKETS_PER5_MAX = 20;
const MAIL_MIN = 2.4, MAIL_GLOW = 0.55;
const CHAT_TAU = 10 * 60 * 1000, CHAT_AT = 4;
const TIDY_MS = 10 * 60 * 1000;
const starScale = (v) => { const s = v / 100; return s > 1 ? s * (1 + 0.25 * (s - 1)) : s; };
const NOVA_SHRINK = 0.72;
const smooth01 = (k) => { k = Math.max(0, Math.min(1, k)); return k * k * (3 - 2 * k); };
const clearStops = (gr, a, col, f0 = CLEAR_F0) => { gr.addColorStop(0, col(a)); for (let j = 0; j <= 16; j++) { const t = j / 16; gr.addColorStop(f0 + (1 - f0) * t, col(a * (1 - t * t * t * (t * (6 * t - 15) + 10)))); } };
const TWIN_P = 0.03;
const BELT_OUT = 1.8, OUTER_GAP = 0.26;
const RING_W = 1.8, CORE = 1.3 * RING_W, REACH = 2.6, BAND_CORE = CORE / REACH, BAND_H = 2 / (1 + BAND_CORE);
const SPECK = 2;
const bandAt = (b) => {
  const m = Math.abs(b), s = b < 0 ? -1 : 1;
  if (m <= BAND_H * BAND_CORE) return (s * m) / BAND_H;
  return s * (BAND_CORE + (1 - BAND_CORE) * (1 - Math.sqrt(Math.max(0, 1 - (2 * (m - BAND_H * BAND_CORE)) / (BAND_H * (1 - BAND_CORE))))));
};
const OUTER_SLOTS = 7, BELT2_W = 0.82;
const BELT2_PAD = 0.2;
const INNER_MAX = 6, MID_MAX = 5;
const INTRO_MS = 5500, PICK_D2 = 484, REST_PITCH = 0.3, ZOOM_MIN = 0.005, AWAY_MS = 1500;
const REST_AFTER_MS = 3000;
function paceOf(q, gap, focused, busy) {
  const fps = busy ? (q === 'low' || !focused ? 31 : 62) : (q === 'low' || !focused ? 20 : 31);
  return Math.max(1, Math.round(1000 / fps / (gap > 0 ? gap : 16.7)));
}
const ZOOM_OUT_LAND = 0.1;
const HELD_MS = 11, FADE_MS = 2400;
const DRAG_EASE = 55;
const TOUR_STILL_MS = 2500, TOUR_GLIDE_MS = 6500, TOUR_GLIDE_MORE = 4500, TOUR_GLIDE_FREE = 12000, TOUR_SWING = 3.2, TOUR_AIM_HW = 0.13, TOUR_SHOT_MS = [45000, 65000];
const TOUR_CRANE_MS = [55000, 80000], TOUR_FREE_MS = [40000, 55000], TOUR_EXIT_MS = 3600;
const CG_IN_MS = 1300, CG_OUT_MS = 1200;
const CG_UP = 0.17, CG_DRIFT = 1.0, CG_DRIFT_SP = 1.8, CG_HZ_EYE = 0.825, CG_BELT_EYE = 0.75, CG_HZ_Y = 0.6, CG_BELT_OUT = 0.85, CG_OUTS = [1.15, 1.35, 1.6];
const CG_TILT = { fhorizon: 0.157, fbelt: 0.157 };
const TOUR_GO = [7000, 34000], TOUR_DT_MAX = 400, TOUR_HIDDEN_MS = 1500;
const TOUR_ZOOM_IN_MS = 5000;
const TOUR_RATE = { orbit: 0.000055, crane: 0.000028, crane3: 0.000028, skim: 0.0000975, dive: 0.0000275, horizon: 0.00004, milky: 0.0000625, ring: 0.00005, top: 0.0000413, flat: 0.00005, egg: 0.00004 };
const TOUR_SHEET = [-0.19, 0.838];
const TOUR_ZT = { skim: [3.75, 10], dive: [3.75, 35], crane: [3, 89], crane3: [3.6, 89], orbit: [2.55, 20], flat: [3, 10], egg: [2.36, 20] };
const TOUR_ZFAR = 0.9;
const TOUR_DOWN = 89 * Math.PI / 180, TOUR_CRANE_LO = 0.2;
const TOUR_ZONE = 0.25, TOUR_FAR = 0.04, TOUR_FAR_TOP = -0.2, TOUR_PITCH = [0.18, 1.22], TOUR_TOP = 1.42, TOUR_START_SWING = 1.6;
const TOUR_LAND = 0.45;
const smooth5 = (k) => { k = Math.max(0, Math.min(1, k)); return k * k * k * (k * (k * 6 - 15) + 10); };
const springStep = (x, v, to, w, dt) => { const d = x - to, c = v + w * d, e = Math.exp(-w * dt); return { x: to + (d + c * dt) * e, v: (v - w * c * dt) * e }; };
const TOUR_KINDS = ['skim', 'dive', 'crane', 'crane3', 'orbit', 'flat', 'egg'];
const TOUR_FREE_KINDS = [];
const TOUR_NAMES = { orbit: 'ORBIT', crane: 'WIDE CRANE', crane3: 'CRANE', skim: 'SKIM', dive: 'DIVE', horizon: 'EVENT HORIZON', milky: 'MILKY WAY', ring: 'RING', top: 'OVERHEAD', flat: 'FLAT', egg: 'DEEP FIELD', fglobe: 'FROM THE GLOBE', fhorizon: 'HORIZON', fbelt: 'BELT' };
const TOUR_WEIGHT = { orbit: 1, crane: 1.2, crane3: 1.1, skim: 1, dive: 1, ring: 0.3, flat: 0.7 };
const FREE_CYP = 0.4943, FREE_KZ = 0.1431;
function orbitEye(yaw, pitch, D) { return rotY(rotX({ x: 0, y: 0, z: -D }, -pitch), -yaw); }
function orbitEq(yaw, pitch, zoom, D, k, W) {
  const e = orbitEye(yaw, pitch, D);
  return { ex: e.x, ey: e.y, ez: e.z, yaw, pitch, roll: 0, g: (D * k * zoom) / W, dref: D, zoom, w: 0 };
}
function lookDir(yaw, pitch) { const cp = Math.cos(pitch); return [-cp * Math.sin(yaw), Math.sin(pitch), cp * Math.cos(yaw)]; }
function arc3(ua, ub, t) {
  const dot = Math.max(-1, Math.min(1, ua[0] * ub[0] + ua[1] * ub[1] + ua[2] * ub[2])), om = Math.acos(dot), so = Math.sin(om);
  if (so < 1e-3 && dot < 0) return null;
  const ka = so < 1e-3 ? 1 - t : Math.sin((1 - t) * om) / so, kb = so < 1e-3 ? t : Math.sin(t * om) / so;
  const c = [ua[0] * ka + ub[0] * kb, ua[1] * ka + ub[1] * kb, ua[2] * ka + ub[2] * kb], cl = Math.hypot(c[0], c[1], c[2]) || 1;
  return [c[0] / cl, c[1] / cl, c[2] / cl];
}
function blendPose(a, b, w) {
  const lin = (x, y) => x + (y - x) * w, lg = (x, y) => Math.exp(Math.log(x) + (Math.log(y) - Math.log(x)) * w);
  const ra = Math.hypot(a.ex, a.ey, a.ez) || 1, rb = Math.hypot(b.ex, b.ey, b.ez) || 1;
  const ce = arc3([a.ex / ra, a.ey / ra, a.ez / ra], [b.ex / rb, b.ey / rb, b.ez / rb], w), r = lg(ra, rb);
  let ex, ey, ez;
  if (ce) { ex = ce[0] * r; ey = ce[1] * r; ez = ce[2] * r; }
  else { ex = lin(a.ex, b.ex); ey = lin(a.ey, b.ey); ez = lin(a.ez, b.ez); }
  let yaw = lin(a.yaw, b.yaw), pitch = lin(a.pitch, b.pitch);
  const da = lookDir(a.yaw, a.pitch), db = lookDir(b.yaw, b.pitch);
  const vx = lin(a.ex + da[0] * a.dref, b.ex + db[0] * b.dref) - ex, vy = lin(a.ey + da[1] * a.dref, b.ey + db[1] * b.dref) - ey, vz = lin(a.ez + da[2] * a.dref, b.ez + db[2] * b.dref) - ez;
  const vl = Math.hypot(vx, vy, vz);
  if (vl > 1e-6) {
    const ys = Math.atan2(-vx, vz);
    yaw = ys + Math.PI * 2 * Math.round((yaw - ys) / (Math.PI * 2));
    pitch = Math.atan2(vy, Math.hypot(vx, vz));
  }
  return { ex, ey, ez, yaw, pitch, roll: lin(a.roll, b.roll), g: lg(a.g, b.g), dref: lin(a.dref, b.dref), zoom: lg(a.zoom, b.zoom), w: lin(a.w, b.w) };
}
function freeAim(E, Tg, roll, g, W, H, cx, cy, tx, ty) {
  const f = g * W, co = Math.cos(-roll), si = Math.sin(-roll), dx = (tx - 0.5) * W, dy = (ty - 0.5) * H;
  const ox = dx * co - dy * si, oy = dx * si + dy * co;
  const rel = { x: Tg.x - E.x, y: Tg.y - E.y, z: Tg.z - E.z };
  let yaw = Math.atan2(-rel.x, rel.z), pitch = Math.atan2(rel.y, Math.hypot(rel.x, rel.z));
  for (let i = 0; i < 40; i++) {
    const q = rotX(rotY(rel, yaw), pitch);
    if (q.z < 1) break;
    yaw -= (cx + (q.x * f) / q.z - (W / 2 + ox)) / f; pitch += (cy + (q.y * f) / q.z - (H / 2 + oy)) / f;
  }
  return { yaw, pitch };
}
function clickOdds(rank, count) {
  if (!(count >= 3) || !(rank >= 0) || rank >= count) return 0.5;
  const k = Math.max(1, Math.min(3, Math.floor(count / 3)));
  return rank < k ? 0.7 : rank >= count - k ? 0.3 : 0.5;
}
function clickKind(rank, count, r) { return r < clickOdds(rank, count) ? 'fhorizon' : 'fbelt'; }
function turnPose(p, phi) {
  const e = rotY({ x: p.ex, y: p.ey, z: p.ez }, -phi);
  return { ex: e.x, ey: e.y, ez: e.z, yaw: p.yaw + phi, pitch: p.pitch, roll: p.roll, g: p.g, dref: p.dref, zoom: p.zoom, w: p.w, R: p.R };
}
function poseProject(pose, p, W, cx, cy) {
  const q = rotX(rotY({ x: p.x - pose.ex, y: p.y - pose.ey, z: p.z - pose.ez }, pose.yaw), pose.pitch);
  if (q.z < 14) return null;
  const s = (pose.g * W) / q.z, cr = Math.cos(pose.roll), sr = Math.sin(pose.roll);
  return { x: cx + (q.x * cr - q.y * sr) * s, y: cy + (q.x * sr + q.y * cr) * s, z: q.z };
}
function clickPose(base, p, win, cx, cy, W, ref, rmax, amp = 0) {
  const TWO = Math.PI * 2, e0 = Math.atan2(base.ex, -base.ez), mx = 70, my = 50;
  const ins = (pose, m, n, zr) => { const q = poseProject(pose, p, W, cx, cy); return q && q.x > win.x0 + m && q.x < win.x1 - m && q.y > win.y0 + n && q.y < win.y1 - n && q.z > zr * rmax ? q : null; };
  for (let i = 0; i <= 126; i++) {
    const d = i === 0 ? 0 : (i % 2 ? 1 : -1) * Math.ceil(i / 2) * 0.05;
    const pose = turnPose(base, ref + d - e0);
    pose.yaw += TWO * Math.round((ref + d - pose.yaw) / TWO);
    const q = ins(pose, mx, my, 0.42);
    if (!q) continue;
    let ok = true;
    if (amp) for (let c = 0; c < 16 && ok; c++) ok = !!ins(driftAt(pose, amp, c & 1 ? 1 : -1, c & 2 ? 1 : -1, c & 4 ? 1 : -1, c & 8 ? 1 : -1), 0, 0, 0.3);
    if (ok) return { pose, d, q };
  }
  return null;
}
function driftPose(p, e, amp, sp = 1) {
  const es = e * sp;
  return driftAt(p, smooth01(e / 4000) * amp, Math.sin(es / 9300 + 0.6), Math.sin(es / 5700 + 2.2), Math.sin(es / 7900 + 1.1), Math.sin(es / 12100 + 4.0));
}
function driftAt(p, fl, a, b, c, d) {
  const R = p.R || 1;
  const turn = fl * (0.085 * a + 0.03 * b), dolly = 1 + fl * 0.035 * d, rise = fl * R * 0.025 * c;
  const o = rotY({ x: p.ex * dolly, y: p.ey * dolly + rise, z: p.ez * dolly }, -turn);
  return { ex: o.x, ey: o.y, ez: o.z, yaw: p.yaw + turn, pitch: p.pitch + fl * (0.008 * c - 0.006 * b), roll: p.roll + fl * 0.012 * d, g: p.g, dref: p.dref * dolly, zoom: p.zoom, w: p.w, R: p.R };
}
function tourBase(kind, u, e, P) {
  const q = smooth5(u), d = P.dir, rj = P.rj || 1, zo = P.zo || 0;
  if (P.fp && TOUR_FREE_KINDS.includes(kind)) { const fp = driftPose(P.fp, e, 1); return { yaw: fp.yaw, pitch: fp.pitch, zoom: fp.zoom, fp }; }
  const zt = TOUR_ZT[kind];
  if (zt) {
    const wl = P.wmin || P.zmin, lw = Math.log(P.zmax / wl), zZ = (Z) => wl * Math.exp(lw * (TOUR_SHEET[0] + (TOUR_SHEET[1] * (Z - 1)) / 6)), zk = 1 / TOUR_SHEET[1];
    const Zt = zt[0], tt = (zt[1] * Math.PI) / 180;
    let yaw = P.yaw0 + d * (TOUR_RATE[kind] || TOUR_RATE.orbit) * rj * e, pitch = tt, Z = Zt;
    if (kind === 'crane' || kind === 'crane3') { const sp = TOUR_DOWN - TOUR_CRANE_LO; pitch = P.up ? TOUR_CRANE_LO + sp * q : TOUR_DOWN - sp * q; Z = Zt + zk * (P.up ? 0.25 - 0.5 * q : -0.25 + 0.5 * q); }
    else if (kind === 'skim') { pitch = tt + 0.05 * (Math.sin(Math.PI * u) ** 2 - 0.5); Z = Zt + zk * (-0.15 + 0.3 * q); }
    else if (kind === 'dive') { pitch = tt + 0.07 * (0.5 - q); Z = Zt + zk * (-0.2 + 0.4 * q); }
    else if (kind === 'orbit') { pitch = tt + (P.up ? -0.04 + 0.08 * q : 0.04 - 0.08 * q); Z = Zt + zk * (P.up ? 0.15 - 0.3 * q : -0.15 + 0.3 * q); }
    else if (kind === 'flat') { pitch = tt + 0.03 * (0.5 - q); Z = Zt + zk * (-0.1 + 0.2 * q); }
    else if (kind === 'egg') { pitch = tt + 0.04 * (0.5 - q); Z = Zt + zk * 0.2 * (1 - q); }
    pitch += P.pj || 0;
    const fl = smooth01(e / 2000), a = Math.sin(e / 4300), b = Math.sin(e / 2700 + 1.3), c = Math.sin(e / 6600 + 0.4);
    yaw += fl * (0.011 * a + 0.005 * b); pitch += fl * (0.015 * c + 0.006 * b);
    const zoom = Math.max(zZ(TOUR_ZFAR), Math.min(P.zmax, zZ(Z) * (1 + fl * 0.007 * a * c)));
    return { yaw, pitch: Math.max(0, Math.min(TOUR_DOWN, pitch)), zoom };
  }
  const ls = Math.log(P.zmax / P.zmin), zw = (w) => P.zmin * Math.exp(ls * Math.max(TOUR_FAR, Math.min(1 - TOUR_ZONE, w))), zlo = zw(TOUR_ZONE), zhi = zw(1 - TOUR_ZONE);
  const zf = (f) => zw(TOUR_ZONE + (1 - 2 * TOUR_ZONE) * Math.max(0, Math.min(1, f)) + zo);
  let yaw = P.yaw0, pitch = REST_PITCH, zoom = zf(0.5);
  if (kind === 'orbit') { yaw += d * TOUR_RATE.orbit * rj * e; pitch = P.up ? 0.24 + 0.36 * q : 0.6 - 0.36 * q; zoom = zf(P.up ? 0.18 - 0.12 * q : 0.06 + 0.12 * q); }
  else if (kind === 'crane') { yaw += d * TOUR_RATE.crane * rj * e; pitch = P.up ? 0.2 + 0.92 * q : 1.12 - 0.92 * q; zoom = zf(P.up ? 0.2 - 0.17 * q : 0.03 + 0.17 * q); }
  else if (kind === 'skim') { yaw += d * TOUR_RATE.skim * rj * e; pitch = 0.22 + 0.12 * Math.sin(Math.PI * u) ** 2; zoom = zf(0.1 + 0.14 * q); }
  else if (kind === 'dive') { yaw += d * TOUR_RATE.dive * rj * e; pitch = 0.85 - 0.6 * q; zoom = zf(0.06 + 0.5 * q); }
  else if (kind === 'horizon') { yaw = P.aimYaw + d * TOUR_RATE.horizon * rj * e; pitch = P.aimPitch + 0.1 * q; zoom = zf(0.02 + 0.1 * q); }
  else if (kind === 'milky') { yaw = P.aimYaw + d * TOUR_RATE.milky * rj * e; pitch = P.aimPitch + 0.2 * q; zoom = zf(0.1); }
  else if (kind === 'ring') { const r0 = Math.max(0.18, Math.min(0.5, Math.log(P.rz / zlo) / Math.log(zhi / zlo))); yaw += d * TOUR_RATE.ring * rj * e; pitch = P.up ? 0.4 + 0.5 * q : 0.9 - 0.5 * q; zoom = zf(r0 - 0.05 + 0.1 * q); }
  else if (kind === 'top') { yaw += d * TOUR_RATE.top * rj * e; pitch = 0.5 + 0.86 * smooth5(u / 0.6); zoom = zf(0.1 - 0.1 * q); }
  else if (kind === 'flat') { yaw += d * TOUR_RATE.flat * rj * e; pitch = 0.19 + 0.06 * q; zoom = zw(0.05 + 0.05 * q); }
  pitch += P.pj || 0;
  const fl = smooth01(e / 2000), a = Math.sin(e / 4300), b = Math.sin(e / 2700 + 1.3), c = Math.sin(e / 6600 + 0.4);
  yaw += fl * (0.011 * a + 0.005 * b); pitch += fl * (0.015 * c + 0.006 * b);
  zoom = Math.max(zo || kind === 'flat' ? zw(TOUR_FAR) : zlo, Math.min(zhi, zoom * (1 + fl * 0.007 * a * c)));
  return { yaw, pitch: Math.max(TOUR_PITCH[0], Math.min(kind === 'top' ? TOUR_TOP : TOUR_PITCH[1], pitch)), zoom };
}
function tourPose(kind, u, e, P) {
  const B = tourBase(kind, u, e, P);
  if (!P.go) return B;
  const w = smooth5(e / P.go), wz = P.gz ? smooth5(e / P.gz) : w;
  return { yaw: P.y0 + (B.yaw - P.y0) * w, pitch: P.p0 + (B.pitch - P.p0) * w, zoom: Math.exp(Math.log(P.f0) + (Math.log(B.zoom) - Math.log(P.f0)) * wz) };
}
function skyAim(sx, sy, F, W, H, fx, fy, near, hw) {
  const per = F.width / SKY_PX, c = -(sx - fx * W) / SKY_PX, mid = c + Math.round((near - c) / per) * per, half = (hw || 0) * W / SKY_PX;
  return { yaw: Math.max(mid - half, Math.min(mid + half, near)), pitch: (fy * H - sy - (H - F.height) / 2) / 110 };
}
function tourPick(R, last, ok) {
  const pool = ok.filter((k) => !last.includes(k)), from = pool.length ? pool : ok, w = from.map((k) => TOUR_WEIGHT[k] || 1);
  let r = R() * w.reduce((s, x) => s + x, 0);
  for (let i = 0; i < from.length; i++) { r -= w[i]; if (r < 0) return from[i]; }
  return from[from.length - 1];
}
const SETTLE_MS = 40000;
const LENS_TE = 3.4, LENS_R = 4;
const GRAVE_TE = 1.15, GRAVE_R = 6;
const INTRO_ZOOM = 1;
const WAVE_AMP = 6;
const LIFT_R = 0.75;
const GLOW_BASE = 1.8, GLOW_CAP = 4, GLOW_PAD = 60, GLOW_CORE = [0.34, 0.62], GLOW_CORE_K = 0.55, GLOW_DISC = [1.0, 0.42], GLOW_DISC_P = 1.4, GLOW_HALO = [1.2, 0.7], GLOW_HALO_K = 0.85, RIM_REACH = [1.2, 0.65], RIM_FROM = 0.2, RIM_SPAN = 0.6, RIM_VIEW = 0.59, RIM_BELTS = 0.6, GLOW_VIEW = 0.75, CRISP_MAX = 0.7;
const GLOW_EASE = 260, GLOW_XF = 650, GLOW_EDGE = [0.12, 0.34], GLOW_FADE = [0.12, 0.12], CLEAR_F0 = 0.4, CLEAR_GROW = 1.2, SET_XF = 450;
const CLEAR_D = { f0: 0, grow: 1.6 };
const CLEAR_FULL = 1.25;
const INK_AMB = { core: [0, 0, 0], disc: [0, 0, 0], halo: [0, 0, 0], rim: 0.5 }, INK_RIM = '#3b342c';
const SET_FADES = new Set(['ringNames', 'nearNames', 'blackHole', 'novas', 'openLoops']);
const SET_EASE = 110, SET_EASED = ['links', 'planetSize', 'glow', 'darkness'];
const XF_HOLD = 700, XF_FADE = 500, XF_DROP = 4000;
const SIZE_HOLD = 160;
const MORPH_MS = 900, MORPH_NUM = ['rmax', 'outerMax', 'outerIn', 'grow', 'spr'], MORPH_EXT = ['ext', 'extAll', 'extLand', 'extCore', 'extOpen'];
const GLOBE_R = 256;
const liftAt = (d, th = THEMES.deep, k = 1) => { const f = Math.exp(-((d / 0.5) ** 2)), c = Math.exp(-((d / 0.42) ** 2)), L = th.lift; return [L[0] + L[3] * c, L[1] + L[4] * c, L[2] + L[5] * c, d >= 1 ? 0 : Math.min(1, 0.41 * f * k)]; };
const paperLum = (dk) => +(0.95 - Math.max(0, Math.min(100, +dk || 0)) / 1000).toFixed(3);
const THEMES = {
  deep: { bg: '#040405', lift: [17, 20, 25, 11, 12, 15], vig: [4, 4, 5], amb: { core: [8, 11, 14], disc: [8, 10, 13], halo: [4, 6, 9], rim: 0.95 }, acc: '#efe0b0', accR: '239, 224, 176', sky: [-1, -1, -1] },
  dusk: { bg: '#060409', lift: [22, 17, 32, 15, 10, 22], vig: [6, 4, 9], amb: { core: [12, 7, 9], disc: [9, 7, 14], halo: [4, 3, 9], rim: 0.95 }, acc: '#cbbcf6', accR: '203, 188, 246', line: 'rgba(184, 168, 240, 0.26)', edge: 'rgba(184, 168, 240, 0.17)', glass: 'rgba(13, 10, 19, 0.88)', glass2: 'rgba(13, 10, 19, 0.9)', box: 'rgba(13, 10, 19, 0.86)', bedge: 'rgba(184, 168, 240, 0.19)', sky: [0.075, 0.045, 0.135] },
  ember: { bg: '#080505', lift: [30, 18, 14, 17, 9, 6], vig: [8, 5, 5], amb: { core: [14, 7, 2], disc: [12, 8, 5], halo: [6, 3, 2], rim: 0.95 }, acc: '#f2c29a', accR: '242, 194, 154', line: 'rgba(240, 168, 120, 0.26)', edge: 'rgba(240, 168, 120, 0.17)', glass: 'rgba(17, 10, 8, 0.88)', glass2: 'rgba(17, 10, 8, 0.9)', box: 'rgba(17, 10, 8, 0.86)', bedge: 'rgba(240, 168, 120, 0.19)', sky: [0.125, 0.055, 0.032] },
  paper: { bg: '#060606', lift: [0, 0, 0, 0, 0, 0], vig: [6, 6, 6], edge: [0.03, 0.42], edgeCol: [20, 20, 20], ink: true, flash: '#a5a5a5', acc: '#efe0b0', accR: '239, 224, 176', sky: [-1, -1, -1] },
  abyssal: { bg: '#03060e', lift: [12, 20, 36, 8, 13, 24], vig: [3, 6, 14], amb: { core: [4, 10, 20], disc: [5, 11, 18], halo: [2, 6, 12], rim: 0.95 }, acc: '#7dc8ff', accR: '125, 200, 255', line: 'rgba(125, 200, 255, 0.26)', edge: 'rgba(125, 200, 255, 0.17)', glass: 'rgba(6, 12, 24, 0.88)', glass2: 'rgba(6, 12, 24, 0.9)', box: 'rgba(6, 12, 24, 0.86)', bedge: 'rgba(125, 200, 255, 0.19)', sky: [0.028, 0.062, 0.142] },
  aurora: { bg: '#030a0a', lift: [12, 28, 26, 8, 18, 16], vig: [3, 10, 9], amb: { core: [4, 15, 13], disc: [5, 13, 12], halo: [2, 8, 8], rim: 0.95 }, acc: '#72f0cb', accR: '114, 240, 203', line: 'rgba(114, 240, 203, 0.26)', edge: 'rgba(114, 240, 203, 0.17)', glass: 'rgba(7, 17, 17, 0.88)', glass2: 'rgba(7, 17, 17, 0.9)', box: 'rgba(7, 17, 17, 0.86)', bedge: 'rgba(114, 240, 203, 0.19)', sky: [0.022, 0.102, 0.092] },
  crimson: { bg: '#0a0306', lift: [32, 11, 17, 18, 6, 10], vig: [10, 3, 6], amb: { core: [16, 4, 8], disc: [13, 5, 8], halo: [8, 2, 4], rim: 0.95 }, acc: '#ff8da6', accR: '255, 141, 166', line: 'rgba(255, 141, 166, 0.26)', edge: 'rgba(255, 141, 166, 0.17)', glass: 'rgba(20, 8, 12, 0.88)', glass2: 'rgba(20, 8, 12, 0.9)', box: 'rgba(20, 8, 12, 0.86)', bedge: 'rgba(255, 141, 166, 0.19)', sky: [0.130, 0.028, 0.055] },
  amethyst: { bg: '#07040e', lift: [24, 14, 36, 15, 8, 24], vig: [7, 4, 14], amb: { core: [12, 6, 19], disc: [10, 6, 16], halo: [6, 3, 11], rim: 0.95 }, acc: '#d4a6ff', accR: '212, 166, 255', line: 'rgba(212, 166, 255, 0.26)', edge: 'rgba(212, 166, 255, 0.17)', glass: 'rgba(14, 8, 24, 0.88)', glass2: 'rgba(14, 8, 24, 0.9)', box: 'rgba(14, 8, 24, 0.86)', bedge: 'rgba(212, 166, 255, 0.19)', sky: [0.088, 0.036, 0.148] },
  emerald: { bg: '#030a06', lift: [10, 30, 18, 6, 18, 10], vig: [3, 10, 6], amb: { core: [4, 16, 9], disc: [4, 13, 8], halo: [2, 8, 5], rim: 0.95 }, acc: '#6ee7a8', accR: '110, 231, 168', line: 'rgba(110, 231, 168, 0.26)', edge: 'rgba(110, 231, 168, 0.17)', glass: 'rgba(7, 18, 12, 0.88)', glass2: 'rgba(7, 18, 12, 0.9)', box: 'rgba(7, 18, 12, 0.86)', bedge: 'rgba(110, 231, 168, 0.19)', sky: [0.024, 0.098, 0.058] },
  void: { bg: '#010102', lift: [6, 6, 8, 4, 4, 6], vig: [1, 1, 2], amb: { core: [3, 3, 4], disc: [3, 3, 4], halo: [1, 1, 2], rim: 0.95 }, acc: '#d8dce6', accR: '216, 220, 230', line: 'rgba(216, 220, 230, 0.22)', edge: 'rgba(216, 220, 230, 0.14)', glass: 'rgba(6, 6, 9, 0.9)', glass2: 'rgba(6, 6, 9, 0.92)', box: 'rgba(6, 6, 9, 0.88)', bedge: 'rgba(216, 220, 230, 0.16)', sky: [0.002, 0.002, 0.004] },
};
const PAPER = { stars: 0.75, glow: 0.3, band: '#888888', bandK: 2, dot: 0.92, ring: 0.35, shine: 1.4, speck: '#767676', speckLo: '#585858', grain: 0.6,
  curve: 1.6, soft: 4, wash: 0.14, bandStars: 900, orbit: 2.2, inkA: 65, inkK: 2, extra: 130, clear: 0.55, clearR: 1.05,
  rock: 1.5, rockA: 0.6, halo: 0 };
const INK = { [C.mint]: '#3e3e3e', [C.sky]: '#2c2c2c', [C.sand]: '#626262', [C.lilac]: '#1a1a1a', [C.salmon]: '#505050', [C.text]: '#080808' };
const unmirror = (hex) => {
  const n = parseInt(hex.slice(1), 16), r = n >> 16, g = (n >> 8) & 255, b = n & 255;
  const ch = (v) => Math.max(0, Math.min(255, Math.round(255 - v)));
  return '#' + ((ch(-0.574 * r + 1.43 * g + 0.144 * b) << 16) | (ch(0.426 * r + 0.43 * g + 0.144 * b) << 8) | ch(0.426 * r + 1.43 * g - 0.856 * b)).toString(16).padStart(6, '0');
};
const inkMemo = new Map();
const inkOf = (hex) => {
  let v = inkMemo.get(hex);
  if (!v) { v = unmirror(INK[hex] || mixHex(mixHex(hex, '#000000', 0.45), INK[C.text], 0.35)); inkMemo.set(hex, v); }
  return v;
};

function hash(s) { let h = 2166136261; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return (h >>> 0) / 4294967296; }
function hslHex(h, s, l) {
  h = ((h % 360) + 360) % 360;
  const c = (1 - Math.abs(2 * l - 1)) * s, x = c * (1 - Math.abs(((h / 60) % 2) - 1)), m = l - c / 2;
  let r = 0, g = 0, b = 0;
  if (h < 60) { r = c; g = x; } else if (h < 120) { r = x; g = c; } else if (h < 180) { g = c; b = x; }
  else if (h < 240) { g = x; b = c; } else if (h < 300) { r = x; b = c; } else { r = c; b = x; }
  const to = (v) => Math.max(0, Math.min(255, Math.round((v + m) * 255))).toString(16).padStart(2, '0');
  return `#${to(r)}${to(g)}${to(b)}`;
}
function rotX(p, a) { const c = Math.cos(a), s = Math.sin(a); return { x: p.x, y: p.y * c - p.z * s, z: p.y * s + p.z * c }; }
function rotY(p, a) { const c = Math.cos(a), s = Math.sin(a); return { x: p.x * c + p.z * s, y: p.y, z: -p.x * s + p.z * c }; }
function viewExtent(rings, rmax, om, dm = 1, rf = 0.65) {
  const D = Math.max(3400, 1.7 * Math.max(1.8 * rmax, om || 0)) * dm, cp = Math.cos(REST_PITCH), sp = Math.sin(REST_PITCH);
  const loops = rings.filter((r) => !r.fresh).map((r) => [r.radius + (r.rout ? rf * r.rout : 0.9 * RING_W * (r.spread || 40)),(r.inclFit !== undefined ? r.inclFit : r.incl) || 0, r.asc || 0, 0.6 * Math.min(r.spread || 40, 96 + 0.02 * r.radius)]);
  if (om) loops.push([om, 0.05, 1.3, 0]);
  const e = { x: 1, up: 1, down: 1 };
  for (const [R, incl, asc, h] of loops) {
    const ci = Math.cos(incl), si = Math.sin(incl), ca = Math.cos(asc), sa = Math.sin(asc);
    for (let j = 0; j < 48; j++) {
      const lx = Math.cos((j / 48) * TAU) * R, lz = Math.sin((j / 48) * TAU) * R;
      for (const ly of [-h, h]) {
        const y = ly * ci - lz * si, z1 = ly * si + lz * ci, x = lx * ca + z1 * sa, z = -lx * sa + z1 * ca;
        for (let k = 0; k < 24; k++) {
          const cy = Math.cos((k / 24) * TAU), sy = Math.sin((k / 24) * TAU), x2 = x * cy + z * sy, z2 = -x * sy + z * cy;
          const y3 = y * cp - z2 * sp, s = D / (D + y * sp + z2 * cp);
          if (Math.abs(x2 * s) > e.x) e.x = Math.abs(x2 * s);
          if (-y3 * s > e.up) e.up = -y3 * s;
          if (y3 * s > e.down) e.down = y3 * s;
        }
      }
    }
  }
  return e;
}
const PALETTE = [C.mint, C.sky, C.sand, C.lilac, C.salmon];
const SAND = ['#f6ecca', C.sand, '#e4d19c', '#d8c289', '#cbb27a'];
const MONO = ['#f2f2f2', '#9a9a9a', '#d4d4d4', '#7e7e7e', '#b8b8b8'];
const HALLOWEEN = ['#f28a2e', '#9b6ddc', '#c9463d', '#8fd14f', '#ece2c8'];
const DUSK = ['#b0465a', '#2f8f87', '#5459c2', '#8a4fa8', '#a87532'];
const CYBERPUNK = ['#00f5ff', '#ff2e97', '#b84dff', '#7dff4d', '#ffe64d'];
const AURORA = ['#6ef7c8', '#38d9c0', '#60b8ff', '#a78bfa', '#b8f7d4'];
const NEBULA = ['#d8b4fe', '#a855f7', '#ec4899', '#60a5fa', '#f5d0fe'];
const SOLAR = ['#fff3b0', '#ffc44d', '#ff8c3a', '#ff5e4d', '#d93848'];
const OCEAN = ['#a8f9ff', '#5ee0f0', '#38a9e8', '#4874e8', '#7c93f5'];
const SAKURA = ['#ffd6e7', '#ffa6c9', '#f781b0', '#d8b4fe', '#fff1f5'];
const EMERALD = ['#b8ffdf', '#6ee7b7', '#34d399', '#10b981', '#86efac'];
const CRIMSON = ['#ffd1dc', '#ff7a98', '#f43f5e', '#c8234a', '#fda4af'];
const SUNSET = ['#ffcf96', '#ff8c69', '#f45b84', '#a855b5', '#ffd9a8'];
const FROST = ['#ffffff', '#dcf2ff', '#a5dcff', '#78bef0', '#cde6ff'];
const PASTEL = ['#a8f0d8', '#a8d8ff', '#ffd1b3', '#d9bfff', '#fff0a8'];
const GOLD = ['#fff5cc', '#ffd966', '#e6b44c', '#c88c32', '#f7e4a3'];
const VAPOR = ['#ff6ad5', '#4deeea', '#c774e8', '#ff9e7d', '#74ee15'];
['#101010', '#2c2c2c', '#1e1e1e', '#484848', '#3a3a3a'].forEach((g, i) => { INK[DUSK[i]] = g; });
const PRESETS = { sand: SAND, mono: MONO, dusk: DUSK, halloween: HALLOWEEN, cyberpunk: CYBERPUNK, aurora: AURORA, nebula: NEBULA, solar: SOLAR, ocean: OCEAN, sakura: SAKURA, emerald: EMERALD, crimson: CRIMSON, sunset: SUNSET, frost: FROST, pastel: PASTEL, gold: GOLD, vapor: VAPOR };
for (const P of Object.values(PRESETS)) P.forEach((c, i) => { if (!INK[c]) INK[c] = ['#3e3e3e', '#626262', '#2c2c2c', '#1a1a1a', '#505050'][i % 5]; });
const RING_PRESETS = {
  interstellar: ['#fff0c4', '#f2c166', '#d99843', '#ffe49e', '#c47e35'],
  nebula: ['#d8b4fe', '#a855f7', '#ec4899', '#818cf8', '#f0abfc'],
  cyberpunk: ['#00f5ff', '#ff2e97', '#b84dff', '#00d4ff', '#ff66b5'],
  aurora: ['#6ef7c8', '#38d9c0', '#60b8ff', '#a78bfa', '#8ff2d2'],
  crimson: ['#ff7a98', '#f43f5e', '#c8234a', '#fda4af', '#e11d48'],
  ocean: ['#a8f9ff', '#5ee0f0', '#38a9e8', '#4874e8', '#7c93f5'],
  sakura: ['#ffd6e7', '#ffa6c9', '#f781b0', '#d8b4fe', '#ffe4f0'],
  emerald: ['#b8ffdf', '#6ee7b7', '#34d399', '#10b981', '#86efac'],
  sunset: ['#ffcf96', '#ff8c69', '#f45b84', '#c06cd4', '#ffd9a8'],
  frost: ['#ffffff', '#dcf2ff', '#a5dcff', '#78bef0', '#cde6ff'],
  amethyst: ['#efe0ff', '#cba6ff', '#a87de8', '#7d52c4', '#e0c2ff'],
  midnight: ['#ffd966', '#8fc8ff', '#e6b44c', '#6ea8f0', '#fff0b8'],
  pastel: ['#a8f0d8', '#a8d8ff', '#ffd1b3', '#d9bfff', '#fff0a8'],
  mono: ['#ffffff', '#cccccc', '#999999', '#e0e0e0', '#b0b0b0'],
  halloween: HALLOWEEN,
};
const DISK_PRESETS = {
  interstellar: ['#fff6dc', '#e2b561', '#ffe3a3', '#c78c38', '#7a521d'],
  nebula: ['#f5d0fe', '#c084fc', '#e879f9', '#8b5cf6', '#581c87'],
  cyberpunk: ['#d6fcff', '#ff5ccd', '#00f5ff', '#a855f7', '#4a1d6b'],
  aurora: ['#d8fff0', '#5eead4', '#6ef7c8', '#38bdf8', '#155e75'],
  crimson: ['#ffe4ec', '#fb7185', '#f43f5e', '#be123c', '#6e1428'],
  ocean: ['#dff8ff', '#67e8f9', '#38bdf8', '#2563eb', '#1e3a8a'],
  sakura: ['#fff0f5', '#f9a8d4', '#fbcfe8', '#d946ef', '#701a75'],
  emerald: ['#dcfce7', '#4ade80', '#6ee7b7', '#16a34a', '#14532d'],
  sunset: ['#ffedd5', '#fb923c', '#fda4af', '#db2777', '#7c2d12'],
  frost: ['#ffffff', '#bae6fd', '#e0f2fe', '#7dd3fc', '#33658a'],
  amethyst: ['#f3e8ff', '#c084fc', '#d8b4fe', '#7e22ce', '#3b0764'],
  royal: ['#fef9c3', '#facc15', '#fde047', '#ca8a04', '#713f12'],
  solar: ['#fef3c7', '#f59e0b', '#fb923c', '#dc2626', '#7f1d1d'],
  silver: ['#ffffff', '#d4d8e0', '#f1f5f9', '#94a3b8', '#475569'],
  ember: ['#ffe4cc', '#e88246', '#ffb478', '#c45627', '#732c14'],
};
const BH_COLORS = {
  gold: [1.0, 0.72, 0.32],
  ice: [0.55, 0.84, 1.0],
  violet: [0.76, 0.48, 1.0],
  crimson: [1.0, 0.28, 0.36],
  emerald: [0.32, 0.94, 0.62],
  cyan: [0.22, 0.92, 1.0],
  white: [0.98, 0.98, 1.0],
  sakura: [1.0, 0.64, 0.80],
  solar: [1.0, 0.50, 0.18],
  azure: [0.28, 0.58, 1.0],
  magenta: [1.0, 0.24, 0.78],
  aurora: [0.36, 0.96, 0.84],
  champagne: [1.0, 0.86, 0.64],
  indigo: [0.46, 0.42, 1.0],
  coral: [1.0, 0.56, 0.44],
};
const GALAXY_PRESETS = {
  interstellar: { theme: 'deep', planetColors: 'gold', blackHoleColor: 'auto', bgTint: 'void', skyStyle: 'milkyway', ringPreset: 'interstellar', orbitColor: 'sand', diskPreset: 'interstellar', beltColor: 'gold', linkColor: 'sand', blackHolePreset: 'golden' },
  nebula: { theme: 'dusk', planetColors: 'nebula', blackHoleColor: 'violet', bgTint: 'void', skyStyle: 'nebula', ringPreset: 'nebula', orbitColor: 'lavender', diskPreset: 'nebula', beltColor: 'violet', linkColor: 'lavender', blackHolePreset: 'nebula' },
  cyberpunk: { theme: 'amethyst', planetColors: 'cyberpunk', blackHoleColor: 'cyan', bgTint: 'void', skyStyle: 'nebula', ringPreset: 'cyberpunk', orbitColor: 'neoncyan', diskPreset: 'cyberpunk', beltColor: 'neoncyan', linkColor: 'magenta', blackHolePreset: 'nebula' },
  aurora: { theme: 'aurora', planetColors: 'aurora', blackHoleColor: 'aurora', bgTint: 'void', skyStyle: 'aurora', ringPreset: 'aurora', orbitColor: 'teal', diskPreset: 'aurora', beltColor: 'teal', linkColor: 'emerald', blackHolePreset: 'nebula' },
  crimson: { theme: 'crimson', planetColors: 'crimson', blackHoleColor: 'crimson', bgTint: 'void', skyStyle: 'supernova', ringPreset: 'crimson', orbitColor: 'rose', diskPreset: 'crimson', beltColor: 'crimson', linkColor: 'rose', blackHolePreset: 'nebula' },
  solar: { theme: 'ember', planetColors: 'solar', blackHoleColor: 'solar', bgTint: 'void', skyStyle: 'pillars', ringPreset: 'sunset', orbitColor: 'amber', diskPreset: 'solar', beltColor: 'amber', linkColor: 'gold', blackHolePreset: 'golden' },
  abyssal: { theme: 'abyssal', planetColors: 'ocean', blackHoleColor: 'azure', bgTint: 'void', skyStyle: 'deepfield', ringPreset: 'ocean', orbitColor: 'cyan', diskPreset: 'ocean', beltColor: 'ice', linkColor: 'cyan', blackHolePreset: 'nebula' },
  sakura: { theme: 'dusk', planetColors: 'sakura', blackHoleColor: 'sakura', bgTint: 'void', skyStyle: 'nebula', ringPreset: 'sakura', orbitColor: 'sakura', diskPreset: 'sakura', beltColor: 'sakura', linkColor: 'sakura', blackHolePreset: 'nebula' },
  emerald: { theme: 'emerald', planetColors: 'emerald', blackHoleColor: 'emerald', bgTint: 'void', skyStyle: 'aurora', ringPreset: 'emerald', orbitColor: 'emerald', diskPreset: 'emerald', beltColor: 'emerald', linkColor: 'emerald', blackHolePreset: 'nebula' },
  synthwave: { theme: 'amethyst', planetColors: 'vapor', blackHoleColor: 'magenta', bgTint: 'void', skyStyle: 'nebula', ringPreset: 'cyberpunk', orbitColor: 'magenta', diskPreset: 'cyberpunk', beltColor: 'magenta', linkColor: 'neoncyan', blackHolePreset: 'nebula' },
  glacier: { theme: 'abyssal', planetColors: 'frost', blackHoleColor: 'ice', bgTint: 'void', skyStyle: 'milkyway', ringPreset: 'frost', orbitColor: 'silver', diskPreset: 'frost', beltColor: 'ice', linkColor: 'silver', blackHolePreset: 'nebula' },
  amethyst: { theme: 'amethyst', planetColors: 'dusk', blackHoleColor: 'indigo', bgTint: 'void', skyStyle: 'nebula', ringPreset: 'amethyst', orbitColor: 'violet', diskPreset: 'amethyst', beltColor: 'violet', linkColor: 'lavender', blackHolePreset: 'nebula' },
  midnight: { theme: 'abyssal', planetColors: 'gold', blackHoleColor: 'champagne', bgTint: 'void', skyStyle: 'pillars', ringPreset: 'midnight', orbitColor: 'gold', diskPreset: 'royal', beltColor: 'gold', linkColor: 'gold', blackHolePreset: 'golden' },
  obsidian: { theme: 'void', planetColors: 'mono', blackHoleColor: 'auto', bgTint: 'void', skyStyle: 'minimal', ringPreset: 'mono', orbitColor: 'silver', diskPreset: 'silver', beltColor: 'silver', linkColor: 'silver', blackHolePreset: 'physical' },
};
const GALAXY_PRESET_KEYS = ['theme', 'planetColors', 'blackHoleColor', 'bgTint', 'skyStyle', 'ringPreset', 'orbitColor', 'diskPreset', 'beltColor', 'linkColor', 'blackHolePreset'];
const CLASSIC = [...PALETTE, '#e89ab8', '#6fc7c0', '#e8b45c', '#8f9ce8'];
const CLASSIC_TINT = CLASSIC.map((c, i) => mixHex(c, CLASSIC[(i + 1) % CLASSIC.length], 0.35));
CLASSIC.forEach((c, i) => { if (!INK[c]) INK[c] = INK[PALETTE[[0, 1, 2, 3, 4, 4, 0, 2, 1][i]]]; INK[CLASSIC_TINT[i]] = INK[c]; });
function graphQuery(src) {
  const s = String(src || ''), toks = [];
  for (let i = 0; i < s.length;) {
    const ch = s[i];
    if (/\s/.test(ch)) { i++; continue; }
    if (ch === '(' || ch === ')') { toks.push({ t: ch }); i++; continue; }
    if (ch === '-' && i + 1 < s.length && !/\s/.test(s[i + 1])) { toks.push({ t: '-' }); i++; continue; }
    if (ch === '[') { const j = s.indexOf(']', i); toks.push({ t: 'prop', v: s.slice(i + 1, j < 0 ? s.length : j) }); i = j < 0 ? s.length : j + 1; continue; }
    let j = i, raw = '';
    while (j < s.length && !/[\s()]/.test(s[j])) {
      if (s[j] === '"') { const k = s.indexOf('"', j + 1), e = k < 0 ? s.length : k; raw += s.slice(j, e + 1); j = e + 1; } else raw += s[j++];
    }
    toks.push(raw === 'OR' ? { t: 'or' } : { t: 'word', v: raw });
    i = j;
  }
  let at = 0, meta = false;
  const unq = (x) => x.replace(/"/g, '').toLowerCase();
  const word = (raw) => {
    const m = /^(file|path|tag|line|section|content|task|task-todo|task-done|match-case|ignore-case):(.*)$/is.exec(raw), op = m ? m[1].toLowerCase() : '', v = unq(m ? m[2] : raw);
    if (op === 'file') return (x) => x.name.toLowerCase().includes(v);
    if (op === 'path') return (x) => x.path.toLowerCase().includes(v);
    if (op === 'tag') { meta = true; const g = v.replace(/^#/, ''); return (x) => x.tags.some((t) => t === g || t.startsWith(g + '/')); }
    if (op || /^\/.*\/$/.test(raw)) return () => false;
    return (x) => x.path.toLowerCase().includes(v);
  };
  const prop = (body) => {
    meta = true;
    const k = body.indexOf(':'), key = (k < 0 ? body : body.slice(0, k)).trim().toLowerCase(), v = k < 0 ? null : unq(body.slice(k + 1).trim());
    return (x) => { const a = x.props[key]; return !!a && (v === null || a.some((e) => e.includes(v))); };
  };
  const unary = () => {
    const t = toks[at++];
    if (!t) return () => true;
    if (t.t === '-') { const f = unary(); return (x) => !f(x); }
    if (t.t === '(') { const f = orq(); if (toks[at] && toks[at].t === ')') at++; return f; }
    if (t.t === 'prop') return prop(t.v);
    if (t.t === 'word') return word(t.v);
    return () => true;
  };
  const andq = () => {
    const fs = [];
    while (at < toks.length && toks[at].t !== ')' && toks[at].t !== 'or') fs.push(unary());
    return fs.length ? (x) => fs.every((f) => f(x)) : () => false;
  };
  const orq = () => {
    const fs = [andq()];
    while (toks[at] && toks[at].t === 'or') { at++; fs.push(andq()); }
    return fs.length === 1 ? fs[0] : (x) => fs.some((f) => f(x));
  };
  if (!toks.length) return null;
  const test = orq();
  return { test, meta };
}
function parseGraphGroups(text) {
  let j; try { j = JSON.parse(text); } catch { return []; }
  const out = [], gs = j && Array.isArray(j.colorGroups) ? j.colorGroups : [];
  for (const g of gs) {
    const rgb = g && g.color && Number(g.color.rgb), q = g && graphQuery(g.query);
    if (q && Number.isFinite(rgb) && rgb >= 0 && rgb <= 0xffffff) out.push({ q, color: '#' + Math.round(rgb).toString(16).padStart(6, '0') });
  }
  return out;
}
function graphColorFn(groups, infoOf) {
  if (!groups || !groups.length) return null;
  return (path) => {
    const info = infoOf(path);
    for (const g of groups) if (g.q.test(info)) return g.color;
    return null;
  };
}
function tint(path) {
  if (!path.includes('/')) return C.text;
  return PALETTE[Math.floor(hash(path.split('/')[0]) * PALETTE.length)];
}
const AGE_STEPS = [['THIS WEEK', '#fff0b3', 7], ['THIS MONTH', '#f7b845', 30], ['3 MONTHS', '#ec7430', 91], ['THIS YEAR', '#c0447c', 365], ['OLDER', '#5b6dc0', Infinity]];
['#1a1a1a', '#383838', '#555555', '#727272', '#8e8e8e'].forEach((g, i) => { INK[AGE_STEPS[i][1]] = g; });
const AGE_KEY_MS = 5000;
function agePlan(paths, mtimeOf, now) {
  const of = new Map(), count = AGE_STEPS.map(() => 0);
  for (const p of paths) { const days = (now - (mtimeOf(p) || 0)) / 864e5; let i = 0; while (days > AGE_STEPS[i][2]) i++; count[i]++; of.set(p, AGE_STEPS[i][1]); }
  return { of, count };
}
function findHub(paths, links, vaultName) {
  if (paths.includes(`${vaultName}.md`)) return `${vaultName}.md`;
  const inbound = new Map();
  for (const targets of Object.values(links || {})) for (const t of Object.keys(targets)) inbound.set(t, (inbound.get(t) || 0) + 1);
  const roots = paths.filter((p) => !p.includes('/')).sort((a, b) => (inbound.get(b) || 0) - (inbound.get(a) || 0));
  return roots.length && (inbound.get(roots[0]) || 0) > 0 ? roots[0] : null;
}
const bell = (s) => (hash(s + 'a') + hash(s + 'b') + hash(s + 'c') - 1.5) / 1.5;
const mix32 = (s) => { let h = (hash(s) * 4294967296) >>> 0; h ^= h >>> 16; h = Math.imul(h, 0x85ebca6b); h ^= h >>> 13; h = Math.imul(h, 0xc2b2ae35); h ^= h >>> 16; return (h >>> 0) / 4294967296; };
const bellTrue = (s) => mix32(s + 'a') + mix32(s + 'b') - 1;
function rng(seed) {
  let a = seed >>> 0;
  return () => { a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}
function noise2(x, y, seed) {
  const xi = Math.floor(x), yi = Math.floor(y), xf = x - xi, yf = y - yi, s = (t) => t * t * (3 - 2 * t);
  const h = (i, j) => { let n = Math.imul(i, 374761393) + Math.imul(j, 668265263) + Math.imul(seed, 1442695041); n = Math.imul(n ^ (n >>> 13), 1274126177); return ((n ^ (n >>> 16)) >>> 0) / 4294967296; };
  const a = h(xi, yi), b = h(xi + 1, yi), c = h(xi, yi + 1), d = h(xi + 1, yi + 1), u = s(xf), v = s(yf);
  return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
}
const fbm = (x, y, seed) => noise2(x, y, seed) * 0.5 + noise2(x * 2.1, y * 2.1, seed + 1) * 0.3 + noise2(x * 4.3, y * 4.3, seed + 2) * 0.2;

const COLL = new Intl.Collator();
const byName = (a, b) => COLL.compare(a, b);
const byNear = (a, b) => a.pn - b.pn;
const baseName = (p) => p.slice(p.lastIndexOf('/') + 1).replace(/\.md$/, '');
const suggTone = (c) => {
  const h = typeof c === 'string' && /^#[0-9a-f]{6}$/i.test(c) ? c : '#efe0b0';
  return { '--sg': mixHex(h, '#ffffff', 0.22), '--sg-hi': mixHex(h, '#ffffff', 0.6), '--sg-lo': mixHex(h, '#000000', 0.62), '--sg-w': rgba(h, 0.14), '--sg-g': rgba(h, 0.4) };
};
const SUGG_READ = 120000, SUGG_STOP =new Set('an and are as at be by for from has have how in is it its of on or that the this to was what when where which who with'.split(' '));
const suggTerms = (q) => {
  const all = [...new Set(String(q).toLowerCase().split(/\s+/).filter((w) => w.length > 1))].slice(0, 8), keep = all.filter((w) => !SUGG_STOP.has(w));
  return (keep.length ? keep : all).slice(0, 6);
};
const contextHit = (low, terms, phrase) => {
  let score = 0, at = -1, got = 0;
  for (const t of terms) {
    const i = low.indexOf(t); if (i < 0) continue;
    got++; if (at < 0 || i < at) at = i;
    let n = 1, j = i;
    while (n < 6 && (j = low.indexOf(t, j + t.length)) >= 0) n++;
    score += n + (low.charCodeAt(low.lastIndexOf('\n', i) + 1) === 35 ? 6 : 0);
  }
  if (!got || got < Math.ceil(terms.length * 0.6)) return null;
  score += got * 20;
  const ph = terms.length > 1 && phrase ? low.indexOf(phrase) : -1;
  if (ph >= 0) { score += 15; at = ph; }
  return { score, at };
};
const cleanLine = (s) => s.replace(/!?\[\[([^\]|]*\|)?([^\]]*)\]\]/g, '$2').replace(/!?\[([^\]]*)\]\([^)]*\)/g, '$1').replace(/\*\*|__|~~|`/g, '')
  .replace(/^\s*(?:#{1,6}\s+|>\s*|[-*+]\s+(?:\[.\]\s+)?|\d+\.\s+)+/, '').replace(/\s+/g, ' ').trim();
const contextSnippet = (text, at, terms) => {
  if (!(at >= 0 && at <= text.length)) at = 0;
  const a = text.lastIndexOf('\n', at - 1) + 1; let b = text.indexOf('\n', at); if (b < 0) b = text.length;
  let line = cleanLine(text.slice(a, b)), c = b + 1;
  for (let k = 0; k < 3 && line.length < 40 && c < text.length; k++) {
    let d = text.indexOf('\n', c); if (d < 0) d = text.length;
    const nx = cleanLine(text.slice(c, d)); c = d + 1;
    if (nx) line += (line ? ' · ' : '') + nx;
  }
  if (line.length <= 150) return line;
  const low = line.toLowerCase(); let p = -1;
  for (const t of terms) { const i = low.indexOf(t); if (i >= 0 && (p < 0 || i < p)) p = i; }
  let s = Math.max(0, p - 45), e = Math.min(line.length, s + 150);
  if (s > 0) { const sp = line.indexOf(' ', s); if (sp >= 0 && sp < p) s = sp + 1; }
  if (e < line.length) { const sp = line.lastIndexOf(' ', e); if (sp > s) e = sp; }
  return (s > 0 ? '…' : '') + line.slice(s, e).trim() + (e < line.length ? '…' : '');
};
const splitHits = (s, terms) => {
  if (!terms.length) return [[s, false]];
  const re = new RegExp('(' + [...terms].sort((x, y) => y.length - x.length).map((t) => t.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('|') + ')', 'gi'), out = [], parts = s.split(re);
  for (let i = 0; i < parts.length; i++) if (parts[i]) out.push([parts[i], i % 2 === 1]);
  return out;
};
const peekLines = (text, at, max = 12) => {
  text = String(text || '');
  let s0 = 0; const fm = /^---\r?\n[\s\S]*?\r?\n---\r?\n/.exec(text); if (fm) s0 = fm[0].length;
  const lines = text.slice(s0).split(/\r?\n/); let hit = 0;
  if (at > s0) { let off = s0; for (let i = 0; i < lines.length; i++) { off += lines[i].length + 1; if (off > at) { hit = i; break; } } }
  let a = hit;
  for (let k = 0; k < 3 && a > 0; k++) { a--; if (/^\s*#{1,6}\s/.test(lines[a])) break; }
  const out = []; let blank = false, chars = 0;
  for (let i = a; i < lines.length && out.length < max && chars < 900; i++) {
    const raw = lines[i], t = cleanLine(raw);
    if (!t) { blank = out.length > 0; continue; }
    if (/^\s*(?:```|---\s*$|\|?\s*:?-{3,})/.test(raw)) continue;
    out.push({ t: t.length > 220 ? t.slice(0, 217).trimEnd() + '…' : t, h: /^\s*#{1,6}\s/.test(raw), gap: blank }); blank = false; chars += t.length;
  }
  return out;
};
const WIDGET_MS = 1200;
const WIDGETS = {
  recent: { name: 'Recent edits', icon: 'history', tip: 'The notes you edited last, newest first, and how many today. A row opens its note.' },
  spark: { name: 'Activity', icon: 'activity', tip: 'How many notes were last edited in each hour or day. A note counts once, at its last edit.' },
  tasks: { name: 'Open tasks', icon: 'list-checks', tip: 'Unticked tasks across the vault, and the notes holding the most. A row opens its note.' },
  inbox: { name: 'Inbox', icon: 'inbox', tip: 'Notes waiting in your inbox folder (a top folder named Inbox, or one you pick), the longest waiting first.' },
  today: { name: 'On this day', icon: 'calendar', tip: 'Notes from this date in earlier years, by when they were made or a date in their name.' },
  opened: { name: 'Most opened', icon: 'eye', tip: 'The notes you open most often. Opening a note often helps make it a planet.' },
  stats: { name: 'Vault stats', icon: 'info', tip: 'The vault in numbers: notes, links, folders, tags, edited this week, new this month.' },
  loose: { name: 'Orphans and broken links', icon: 'unlink', tip: "Notes with no links at all (click to visit them one by one) and links to notes that don't exist yet." },
  note: { name: 'A note…', icon: 'file-text', many: true, tip: 'The start of a note you picked, kept at hand. Its name opens it.' },
  folder: { name: 'A folder or tag…', icon: 'folder', many: true, tip: 'A folder or #tag you picked: how many notes are in it, and the newest.' },
  chart: { name: 'A chart from a note…', icon: 'line-chart', many: true, tip: "A live line of a note's numbers (a table column, key: number lines, or a chart). Redraws when the note changes." },
};
const CHART_MAX = 120;
const CHART_NUM = /^[-+−]?\$?\s*\d[\d,]*(?:\.\d+)?\s*[kKmMbB%]?$/;
function chartNumOf(s) {
  const t = String(s == null ? '' : s).replace(/\*\*|__|`/g, '').trim();
  if (!CHART_NUM.test(t)) return null;
  const m = /[kKmMbB]$/.exec(t), v = parseFloat(t.replace(/[−]/, '-').replace(/[$,\s%kKmMbB]/g, ''));
  return isFinite(v) ? v * (m ? { k: 1e3, m: 1e6, b: 1e9 }[m[0].toLowerCase()] : 1) : null;
}
function chartNums(text) {
  const src = String(text || '').replace(/^---\r?\n[\s\S]*?\r?\n---\r?\n?/, ''), lines = src.split(/\r?\n/), done = (vals, label, from) =>
    vals.length >= 2 ? { vals: vals.slice(-CHART_MAX), label: (label || '').trim().slice(0, 40), from } : null;
  const mer = /```mermaid[^\n]*\n([\s\S]*?)```/g;
  for (let b; (b = mer.exec(src));) {
    if (!/xychart/.test(b[1])) continue;
    const ln = /^\s*line\s*(?:"[^"]*"\s*)?\[([^\]]*)\]/m.exec(b[1]), ti = /^\s*title\s+"?([^"\n]*)"?/m.exec(b[1]);
    const r = ln && done(ln[1].split(',').map(chartNumOf).filter((v) => v !== null), ti && ti[1], 'chart');
    if (r) return r;
  }
  const tables = [];
  let cur = null;
  for (const l of lines) {
    if (/^\s*\|/.test(l)) { if (!cur) tables.push(cur = []); cur.push(l.trim().replace(/^\||\|$/g, '').split('|').map((c) => c.trim())); } else cur = null;
  }
  for (let i = tables.length - 1; i >= 0; i--) {
    const T = tables[i];
    if (T.length < 4 || !T[1].every((c) => /^:?-{2,}:?$/.test(c) || c === '')) continue;
    const body = T.slice(2);
    for (let c = T[0].length - 1; c >= 0; c--) {
      const vals = body.map((r) => chartNumOf(r[c])).filter((v) => v !== null);
      if (vals.length >= 2 && vals.length >= body.length * 0.6) return done(vals, T[0][c], 'table');
    }
  }
  const kv = [], bare = [];
  for (const l of lines) {
    const m = /^\s*(?:[-*+]\s+)?([^:|#\n]{1,40}?)\s*[:=]\s*(\S.*?)\s*$/.exec(l), v = m && chartNumOf(m[2]);
    if (v != null) { kv.push(v); continue; }
    const n = /^\s*(?:[-*+]\s+)?(\S.*?)\s*$/.exec(l), w = n && chartNumOf(n[1]);
    if (w != null) bare.push(w);
  }
  return done(kv, '', 'lines') || done(bare, '', 'lines');
}
const chartFmt = (v) => { const a = Math.abs(v), s = v < 0 ? '−' : ''; return a >= 1e9 ? `${s}${+(a / 1e9).toFixed(1)}B` : a >= 1e6 ? `${s}${+(a / 1e6).toFixed(1)}M` : a >= 1e4 ? `${s}${+(a / 1e3).toFixed(1)}k` : `${s}${+a.toFixed(a >= 100 ? 0 : 2)}`; };
const WIDGET_DEFAULT = [{ id: 'w:recent', type: 'recent', n: 5 }, { id: 'w:spark', type: 'spark', span: '14d' }, { id: 'w:stats', type: 'stats' }];
const SPANS = {
  '24h': { label: '24 hours', n: 24, ms: 36e5, foot: '24 hours · by last edit' },
  '14d': { label: '14 days', n: 14, ms: 864e5, foot: '14 days · by last edit' },
  '90d': { label: '90 days', n: 45, ms: 1728e5, foot: '90 days · by last edit' },
};
const MONTHS = 'JAN FEB MAR APR MAY JUN JUL AUG SEP OCT NOV DEC'.split(' ');
const DUE_KEYS = ['due', 'deadline', 'due-date', 'dueDate', 'due_date'];
const DUE_STEPS = [['LATE', '#e0568f', -1], ['TODAY', '#ec7430', 0], ['THIS WEEK', '#f7b845', 7], ['LATER', '#fff0b3', Infinity]], DUE_ROWS = 5;
const dueStep = (days) => DUE_STEPS.findIndex((s) => days <= s[2]);
const dueWhen = (days) => (days < 0 ? `${-days}D LATE` : days === 0 ? 'TODAY' : `${days}D`);
const LOOP_HOLD_MS = 900;
const dayOf = (v) => {
  if (Array.isArray(v)) v = v[0];
  const m = v == null ? null : /^\s*(\d{4})-(\d{1,2})-(\d{1,2})/.exec(String(v));
  if (!m || +m[2] < 1 || +m[2] > 12 || +m[3] < 1 || +m[3] > 31) return 0;
  return new Date(+m[1], +m[2] - 1, +m[3]).getTime();
};
const dueOf = (fm, text) => {
  if (fm && (fm.done === true || /^(done|complete|completed|finished)$/i.test(String(fm.status || '').trim()))) return 0;
  let best = 0;
  if (fm) for (const k of DUE_KEYS) { const d = dayOf(fm[k]); if (d) { best = d; break; } }
  if (text) for (const line of text.match(/^[ \t>]*(?:[-*+]|\d+[.)]) \[[ /]\].*$/gm) || []) {
    const m = /(?:📅|\bdue::)\s*(\d{4}-\d{1,2}-\d{1,2})/.exec(line), d = m ? dayOf(m[1]) : 0;
    if (d && (!best || d < best)) best = d;
  }
  return best;
};
const agoShort = (t, now = Date.now()) => {
  const s = Math.max(0, now - t) / 1000;
  if (s < 60) return 'now';
  if (s < 3600) return `${Math.floor(s / 60)}m`;
  if (s < 86400) return `${Math.floor(s / 3600)}h`;
  const d = Math.floor(s / 86400);
  if (d < 14) return `${d}d`;
  if (d < 60) return `${Math.floor(d / 7)}w`;
  if (d < 365) return `${Math.floor(d / 30.44)}mo`;
  return `${Math.floor(d / 365.25)}y`;
};
const topBy = (items, n, key) => {
  const top = [], ks = [];
  if (!(n > 0)) return top;
  for (const x of items) {
    const k = key(x);
    if (!(k > -Infinity)) continue;
    if (top.length === n && k <= ks[n - 1]) continue;
    let i = top.length === n ? n - 1 : top.length;
    while (i > 0 && ks[i - 1] < k) { top[i] = top[i - 1]; ks[i] = ks[i - 1]; i--; }
    top[i] = x; ks[i] = k;
  }
  return top;
};
const sparkBuckets = (items, key, n, ms, end) => {
  const out = new Array(n).fill(0), start = end - n * ms;
  for (const x of items) { const t = key(x); if (t >= start && t < end) out[Math.floor((t - start) / ms)]++; }
  return out;
};
const foldersOf = (paths) => {
  const s = new Set();
  for (const p of paths) for (let i = p.indexOf('/'); i > 0; i = p.indexOf('/', i + 1)) s.add(p.slice(0, i));
  return s;
};
let Picker = null;
function openPicker(app, items, text, placeholder, done) {
  if (!Picker) Picker = class extends FuzzySuggestModal {
    constructor(a, o) { super(a); this.o = o; if (this.setPlaceholder) this.setPlaceholder(o.placeholder); }
    getItems() { return this.o.items; }
    getItemText(x) { return this.o.text(x); }
    onChooseItem(x) { this.o.done(x); }
  };
  const m = new Picker(app, { items, text, placeholder, done });
  m.open();
  return m;
}
function folderChips(el, app, P, key) {
  const paint = () => {
    el.textContent = '';
    const cur = settingOf(P.settings, key).map((s) => s.trim()).filter(Boolean);
    el.dataset.v = cur.join('\n');
    for (const f of cur) {
      const c = el.appendChild(document.createElement('span')); c.className = 'rn-chip'; c.textContent = f;
      const x = c.appendChild(document.createElement('i')); x.textContent = '✕'; x.title = 'Back on the map';
      x.onclick = () => { P.setSetting(key, cur.filter((y) => y !== f)); paint(); };
    }
    const add = el.appendChild(document.createElement('span')); add.className = 'rn-chip rn-chip-add'; add.textContent = '+ folder';
    add.onclick = () => {
      if (!FuzzySuggestModal) return;
      const have = new Set(cur), items = [...foldersOf(app.vault.getMarkdownFiles().map((f) => f.path))].filter((f) => !have.has(f)).sort();
      openPicker(app, items, (x) => x, 'Pick a folder to keep off the map', (f) => { P.setSetting(key, [...settingOf(P.settings, key).map((s) => s.trim()).filter(Boolean), f]); paint(); });
    };
  };
  paint();
  return paint;
}
const PLANET_ALL = 2500, PLANET_SUM = 1500, PLANET_MIN = 30, PLANET_FOCUS = 400, RING_CAP = 12, BIG_EDGES = 6000;
const GROUP_MODES = ['auto', 'folders', 'tags', 'clusters'];
function groupNotes(members, o = {}) {
  const prefix = o.prefix || '', tagp = o.tagp || '', hub = o.hub || null, cap = o.cap || RING_CAP;
  const list = members.filter((p) => p !== hub);
  const folders = () => {
    const g = new Map(), child = new Map();
    for (const p of list) {
      const rest = p.startsWith(prefix) ? p.slice(prefix.length) : p, i = rest.indexOf('/'), k = i < 0 ? '' : rest.slice(0, i);
      g.set(p, k);
      if (k && !child.has(k)) child.set(k, { kind: 'folder', name: k, prefix: prefix + k + '/', tagp });
    }
    return { mode: 'folders', groupOf: g, child };
  };
  const tags = () => {
    if (!o.tagsOf) return null;
    const segs = new Map(), freq = new Map();
    let tagged = 0;
    for (const p of list) {
      let s = null;
      for (const t of o.tagsOf(p) || []) {
        if (t.length <= tagp.length || !t.startsWith(tagp)) continue;
        const r = t.slice(tagp.length), i = r.indexOf('/'), seg = i < 0 ? r : r.slice(0, i);
        if (seg && !(s && s.includes(seg))) (s || (s = [])).push(seg);
      }
      if (s) { tagged++; segs.set(p, s); for (const x of s) freq.set(x, (freq.get(x) || 0) + 1); }
    }
    const g = new Map(), child = new Map(), restKey = tagp ? '' : 'UNTAGGED', loose = new Set();
    for (const p of list) {
      const s = segs.get(p);
      if (!s) { g.set(p, restKey); if (restKey) loose.add(p); continue; }
      let best = s[0];
      for (const x of s) { const d = freq.get(x) - freq.get(best); if (d > 0 || (d === 0 && byName(x, best) < 0)) best = x; }
      const k = '#' + best; g.set(p, k);
      if (!child.has(k)) child.set(k, { kind: 'tag', name: k, tag: tagp + best, prefix, tagp: tagp + best + '/' });
    }
    if (loose.size) child.set(restKey, { kind: 'set', name: restKey, set: loose, prefix, tagp });
    return { mode: 'tags', groupOf: g, child, tagged };
  };
  const clusters = () => {
    if (!o.nbrs) return null;
    const L = [...list].sort(byName), N = L.length, idx = new Map(L.map((p, i) => [p, i]));
    const deg = new Int32Array(N), nb = new Array(N);
    let E = 0;
    for (let i = 0; i < N; i++) {
      const out = [];
      for (const q of o.nbrs(L[i]) || []) { const j = idx.get(q); if (j !== undefined && j !== i) out.push(j); }
      nb[i] = out; deg[i] = out.length; E += out.length;
    }
    const st = new Int32Array(N + 1), to = new Int32Array(E), wt = new Float64Array(N), lab = new Int32Array(N), acc = new Float64Array(N), seen = [];
    for (let i = 0; i < N; i++) { st[i + 1] = st[i] + deg[i]; to.set(nb[i], st[i]); wt[i] = 1 / Math.sqrt(deg[i] || 1); lab[i] = i; }
    for (let round = 0; round < 12; round++) {
      let moved = 0;
      for (let i = 0; i < N; i++) {
        if (!deg[i]) continue;
        for (let e = st[i]; e < st[i + 1]; e++) { const j = to[e], l = lab[j]; if (!acc[l]) seen.push(l); acc[l] += wt[j]; }
        let best = lab[i], bw = acc[best] || 0;
        for (const l of seen) { const w = acc[l]; if (w > bw + 1e-9 || (Math.abs(w - bw) <= 1e-9 && l < best)) { best = l; bw = w; } }
        for (const l of seen) acc[l] = 0;
        seen.length = 0;
        if (best !== lab[i]) { lab[i] = best; moved++; }
      }
      if (!moved) break;
    }
    const size = new Map(), top = new Map();
    for (let i = 0; i < N; i++) { const l = lab[i]; size.set(l, (size.get(l) || 0) + 1); const b = top.get(l); if (b === undefined || deg[i] > deg[b]) top.set(l, i); }
    const keep = [...size].filter((x) => x[1] >= 3).sort((a, b) => b[1] - a[1] || a[0] - b[0]).slice(0, cap - 1);
    const name = new Map(), used = new Set(['loose', '']);
    for (const [l] of keep) {
      const nm0 = baseName(L[top.get(l)]) || 'cluster';
      let nm = nm0, k = 2; while (used.has(nm.toLowerCase())) nm = `${nm0} ${k++}`;
      used.add(nm.toLowerCase()); name.set(l, nm);
    }
    const g = new Map(), sets = new Map();
    for (let i = 0; i < N; i++) { const k = name.get(lab[i]) || 'LOOSE'; g.set(L[i], k); let s = sets.get(k); if (!s) sets.set(k, (s = new Set())); s.add(L[i]); }
    const child = new Map([...sets].map(([k, s]) => [k, { kind: 'set', name: k, set: s, prefix, tagp }]));
    return { mode: 'clusters', groupOf: g, child, links: E / 2 };
  };
  const count = (r) => { const c = new Map(); if (r) for (const k of r.groupOf.values()) c.set(k, (c.get(k) || 0) + 1); return c; };
  const rings = (r) => { const c = count(r); c.delete(''); return c.size; };
  const mode = GROUP_MODES.includes(o.mode) ? o.mode : 'auto';
  let r = null;
  if (mode === 'auto') {
    const f = folders(), most = Math.max(0, ...count(f).values());
    if (rings(f) >= 2 && most <= 0.85 * list.length) r = f;
    else {
      const t = tags();
      if (t && t.tagged >= 0.3 * list.length && rings(t) >= 3) r = t;
      else { const c = list.length >= 40 ? clusters() : null; r = c && c.links >= 20 && rings(c) >= 2 ? c : f; }
    }
    r.auto = true;
  } else {
    for (const fn of { folders: [folders, clusters], tags: [tags, folders, clusters], clusters: [clusters, folders] }[mode]) { const x = fn(); if (x && rings(x) >= 2) { r = x; break; } }
    if (!r) r = folders();
  }
  const pinned = new Set(o.keep || []), c = count(r); c.delete('');
  for (const k of pinned) c.delete(k);
  if (c.size > cap) {
    const keep = new Set([...c].sort((a, b) => b[1] - a[1] || byName(a[0], b[0])).slice(0, cap - 1).map((x) => x[0]).concat([...pinned]));
    const more = `+${c.size - keep.size} MORE`, set = new Set();
    for (const [p, k] of r.groupOf) if (k && !keep.has(k)) { r.groupOf.set(p, more); set.add(p); }
    for (const k of [...r.child.keys()]) if (!keep.has(k)) r.child.delete(k);
    r.child.set(more, { kind: 'set', name: more, set, prefix, tagp, more: true });
  }
  r.groups = Math.min(cap, c.size);
  return r;
}
function inScope(s, p, tagsOf) {
  if (!s || s.kind === 'root') return true;
  if (s.kind === 'folder') return p.startsWith(s.prefix);
  if (s.kind === 'set') return s.set.has(p);
  if (s.kind === 'tag') { const T = s.tag, T2 = T + '/'; for (const t of (tagsOf && tagsOf(p)) || []) if (t === T || t.startsWith(T2)) return true; return false; }
  return true;
}
function scopeHub(scope, members, inbound) {
  const nm = String(scope.name || '').replace(/^#/, '').toLowerCase();
  if (!nm || !members.length) return null;
  const own = `${scope.prefix || ''}${scope.name}.md`;
  let named = null;
  for (const p of members) { if (p === own) return p; if (!named && baseName(p).toLowerCase() === nm) named = p; }
  if (named) return named;
  let best = null, bc = 0;
  for (const p of members) {
    if (scope.kind === 'folder' && p.indexOf('/', scope.prefix.length) >= 0) continue;
    const c = (inbound && inbound.get(p)) || 0;
    if (c > bc || (c && c === bc && byName(p, best) < 0)) { bc = c; best = p; }
  }
  return best;
}
const planetScore = (gdeg, age, views) => Math.log2(1 + gdeg) + 1.5 * Math.exp(-Math.max(0, age) / 1.2096e9) + 1.2 * Math.log2(1 + (views || 0));
function layout(paths, hub = null, opts = {}) {
  const pathSet = new Set(paths), outerSet = new Set(opts.outer || []), fresh = (opts.fresh || []).filter((p) => p !== hub && pathSet.has(p)), freshSet = new Set(fresh);
  const G = opts.groupOf, M = opts.memo, C2 = opts.cache;
  if (M && M.size > 4 * paths.length + 5000) M.clear();
  if (C2 && C2.size > 96) C2.clear();
  const B3 = (p) => { let b = M && M.get(p); if (!b) { b = [bell(p + 't'), bellTrue(p + 'r'), bell(p + 'y'), (hash(p) * 4294967296) >>> 0]; if (M) M.set(p, b); } return b; };
  const groups = new Map();
  for (const p of paths) {
    if (freshSet.has(p)) continue;
    const top = G ? (p === hub ? '' : G.get(p) || '') : p.includes('/') ? p.slice(0, p.indexOf('/')) : '';
    let g = groups.get(top); if (!g) groups.set(top, (g = [])); g.push(p);
  }
  const bySize = (a, b) => groups.get(a).length - groups.get(b).length || byName(a, b);
  const tops = [...groups.keys()].filter((k) => k && !outerSet.has(k)).sort(bySize);
  const loose0 = (groups.get('') || []).some((p) => p !== hub), room = INNER_MAX - (loose0 ? 1 : 0);
  const NG0 = tops.length >= 6 ? 2 : tops.length >= 3 ? 1 : 0, NG = opts.giants === false ? 0 : Math.max(NG0, tops.length - room);
  const folders = tops.slice(0, tops.length - NG), giants = new Set(tops.slice(tops.length - NG));
  const band = (n) => 34 + 8 * Math.sqrt(n);
  const n0 = (groups.get('') || []).length, loose = (groups.get('') || []).filter((p) => p !== hub).length;
  const sp = opts.spacing || 1;
  const GS = Math.max(1, opts.globe || 1), GRL = GLOBE_R * GS;
  const orbits = (c, e, sp = opts.spacing || 1, room = true) => {
    const LANE = (a, b) => (c + 0.35) * (a + b) + 80, CLEAR = (b) => (e + 0.35) * b + 80;
    const out = [Math.max(180, GRL + CLEAR(band(loose)))];
    folders.forEach((name, i) => {
      const count = groups.get(name).length, pc = i ? groups.get(folders[i - 1]).length : n0;
      const from = i || loose ? out[i] + LANE(band(pc), band(count)) * sp : GRL + CLEAR(band(count)) * sp;
      out.push(Math.max(180 + (70 + i * 118) * sp, from));
    });
    const first = loose ? 0 : 1, last0 = out[out.length - 1], fr = NG ? 0.2 : 0.12;
    if (out.length > first + 1) { const d = Math.max(0, (fr * last0 - out[first]) / (1 - fr)); for (let i = first; i < out.length; i++) out[i] += d; }
    if (room && (GS > 1 || opts.globeR) && out.length > first + 1) {
      const nF = loose || groups.get(folders[0]).length;
      let s = 0;
      for (let it = 0; it < 4; it++) { const Ge = GS * (opts.globeR || GLOBE_R * Math.max(1, Math.min(2.6, (0.075 * (out[out.length - 1] + s)) / GLOBE_R))); s = Math.max(0, 2.4 * Ge + CLEAR(band(nF)) - out[first]); }
      if (s) for (let i = first; i < out.length; i++) out[i] += s;
    }
    return out;
  };
  const R1 = orbits(CORE, REACH), R0 = orbits(1.3, 1.3, 1, false), R1u = sp === 1 && !opts.globeR && GS <= 1 ? R1 : orbits(CORE, REACH, 1, false);
  const tf = opts.tilt === undefined ? 1 : opts.tilt, ti = (a) => ({ incl: a * tf, inclFit: a });
  const rRand = !!opts.randomTilt, rSeed = opts.tiltSeed || 1;
  const rTilt = (tag, defA, defAsc) => {
    if (!rRand) return { ...ti(defA), asc: defAsc };
    const h1 = hash(`${rSeed}:${tag}:i`), h2 = hash(`${rSeed}:${tag}:a`);
    return { ...ti((h1 * 2 - 1) * 0.48), asc: h2 * TAU };
  };
  const rings = [{ name: '', count: n0, radius: R1[0], ...rTilt('root:0', 0.1, 0) }];
  folders.forEach((name, i) => {
    const radius = R1[i + 1];
    rings.push({ name, count: groups.get(name).length, radius, ...rTilt(`in:${name}:${i}`, (i % 2 ? 1 : -1) * Math.min(0.06 + 0.028 * i, 0.06 + 400 / radius), 0.4 + i * 1.07) });
  });
  rings.forEach((ring, i) => { ring.w = RING_SPIN[i % RING_SPIN.length] * SPIN; });
  const nodes = [];
  const place = (ring, ri) => {
    const raw = groups.get(ring.name) || [], hasHub = !!hub && raw.includes(hub), n = raw.length - (hasHub ? 1 : 0);
    if (hasHub) nodes.push({ path: hub, ring: -1, th: 0, l: null, x: 0, y: 0, z: 0, fresh: false });
    const spread = 34 + 8 * Math.sqrt(n);
    ring.spread = spread;
    if (opts.fitOnly) return;
    let key = null, tpl = null;
    if (C2) {
      let sx = 0, ss = 0;
      for (const p of raw) if (p !== hub) { const h = B3(p)[3]; sx ^= h; ss = (ss + h) >>> 0; }
      key = `${ring.name}\u0001${ring.radius}\u0001${ring.incl}\u0001${ring.asc}\u0001${n}\u0001${sx}\u0001${ss}\u0001${Math.round(ring.rin)}\u0001${Math.round(ring.rout)}`;
      tpl = C2.get(key);
    }
    if (!tpl) {
      const others = raw.filter((p) => p !== hub).sort(byName);
      const ci = Math.cos(ring.incl), si = Math.sin(ring.incl), ca = Math.cos(ring.asc), sa = Math.sin(ring.asc);
      const hy = Math.min(spread, 96 + 0.02 * ring.radius) * 1.15;
      const ls = others.map((p, j) => {
        const b = B3(p), bv = b[1], th = (j / Math.max(1, n)) * Math.PI * 2 + b[0] * 0.3, r = ring.radius + (bv < 0 ? bv * ring.rin : bv * ring.rout);
        return { x: Math.cos(th) * r, y: b[2] * hy, z: Math.sin(th) * r };
      });
      const even = roomFor(TAU * ring.radius, Math.max(1, (0.22 * (ring.rin + ring.rout)) / 0.48), 1.2 * hy, n);
      spaceOut(ls, Math.min(0.6 * even, Math.max(PLANET_GAP, 0.45 * even)));
      tpl = others.map((p, j) => {
        const l = ls[j], th = Math.atan2(l.z, l.x);
        const y1 = l.y * ci - l.z * si, z1 = l.y * si + l.z * ci;
        return { path: p, th, l, x: l.x * ca + z1 * sa, y: y1, z: -l.x * sa + z1 * ca };
      });
      if (C2) C2.set(key, tpl);
    }
    for (const o of tpl) nodes.push({ path: o.path, ring: ri, th: o.th, l: o.l, x: o.x, y: o.y, z: o.z, fresh: false });
  };
  const last = rings[rings.length - 1], tail = 50 + 10 * Math.sqrt(last.count || 1), rmax = last.radius + RING_W * tail;
  const rmax1 = R1u[R1u.length - 1] + RING_W * tail, spr = rmax / rmax1;
  const grow = Math.max(1, rmax1 / (R0[R0.length - 1] + tail)) * spr;
  const line = 2 * REACH * (34 + 8 * Math.sqrt(10)) + 0.12 * rmax, start = (BELT_OUT + OUTER_GAP) * rmax;
  const outs = [...outerSet].filter((k) => groups.has(k)).concat([...giants]).sort(bySize), capped = NG > NG0 || outs.length > MID_MAX;
  const MID = outs.length > MID_MAX + 3 ? 3 : MID_MAX;
  const lw = opts.oldLanes ? rmax * sp : rmax1 * sp;
  const lane = (name) => (giants.has(name) && !capped ? 0.3 : 0.12) * lw;
  let need = start + 0.12 * lw;
  outs.slice(0, MID).forEach((name, j, a) => { need += 2 * REACH * band(groups.get(name).length) + (j < a.length - 1 ? lane(name) : 0); });
  const b2in = outs.length && !opts.oldLanes ? need : Math.max(start + OUTER_SLOTS * line, need);
  const b2 = opts.belt2 ? { in: b2in, out: b2in + BELT2_W * rmax, c: b2in / rmax + BELT2_W / 2 } : null;
  let edge = start;
  outs.forEach((name, j) => {
    const count = groups.get(name).length, spread = 34 + 8 * Math.sqrt(count);
    if (b2 && j >= MID) edge = Math.max(edge, b2.out + BELT2_PAD * rmax);
    if (b2 && edge + spread * 2 * REACH > b2.in) edge = Math.max(edge, b2.out + BELT2_PAD * rmax);
    const radius = edge + spread * REACH;
    const ring = { name, count, radius, ...rTilt(`out:${name}:${j}`, (j % 2 ? -1 : 1) * Math.min(0.08 + 0.03 * j, 0.03 + 400 / radius), 2.1 + j * 1.9), outer: true, giant: giants.has(name), far: j >= MID };
    ring.w = 0.35 * RING_SPIN[(rings.length + 3) % RING_SPIN.length] * SPIN;
    rings.push(ring);
    edge = ring.radius + spread * REACH + lane(name);
  });
  const real = rings.filter((r) => { const raw = groups.get(r.name) || []; return raw.length - (hub && raw.includes(hub) ? 1 : 0) > 0; });
  const Ge0 = GS * (opts.globeR || GLOBE_R * Math.max(1, Math.min(2.6, (0.075 * R1[R1.length - 1]) / GLOBE_R)));
  const lows = [1.6 * Ge0, BELT_OUT * rmax], highs = [1.28 * rmax];
  if (b2) { lows.push(b2.out); highs.push(b2.in); }
  if (fresh.length) highs.push(edge + 40);
  real.forEach((ring, k) => {
    const r = ring.radius, prev = real[k - 1], next = real[k + 1];
    let wIn = Infinity, wOut = Infinity;
    for (const w of lows) if (w < r) wIn = Math.min(wIn, r - w);
    for (const w of highs) if (w > r) wOut = Math.min(wOut, w - r);
    const nIn = prev ? r - prev.radius : Infinity, nOut = next ? next.radius - r : Infinity;
    let gi = Math.min(nIn, wIn), go = Math.min(nOut, wOut);
    if (!isFinite(gi)) gi = go;
    if (!isFinite(go)) go = gi;
    if (!isFinite(gi)) gi = go = band(ring.count) * REACH;
    const gIn = wIn < nIn && nOut <= wOut ? Math.min(gi, go) : gi, gOut = wOut < nOut && nIn <= wIn ? Math.min(go, gi) : go;
    ring.rin = 0.48 * Math.max(0, gIn); ring.rout = 0.48 * Math.max(0, gOut);
  });
  for (let i = 0; i < rings.length; i++) place(rings[i], i);
  let outerMax = 0, outerNear = 0;
  rings.forEach((g) => { if (!g.outer) return; const e = g.radius + Math.max(band(g.count) * REACH, g.rout || 0); outerMax = Math.max(outerMax, e); if (!g.far) outerNear = Math.max(outerNear, e); });
  if (fresh.length) {
    const ring = { name: '', count: fresh.length, radius: edge + 40, ...rTilt('fresh:0', 0.05, 1.3), fresh: true, w: 0.25 * SPIN, spread: 40 };
    rings.push(ring);
    const ri = rings.length - 1, hop = b2 ? Math.min(b2.out - b2.in + BELT2_PAD * rmax + 40, Math.max(0, b2.out + BELT2_PAD * rmax - ring.radius)) : 0;
    const fl = fresh.map((p, k) => {
      const b = B3(p);
      let r = ring.radius + 34 * Math.sqrt(k) + b[1] * 16;
      if (hop && r + 40 > b2.in) r += hop;
      const th = k * 2.39996 + b[0] * 0.25;
      return { x: Math.cos(th) * r, y: b[2] * 34, z: Math.sin(th) * r };
    });
    const fw = 34 * Math.sqrt(fresh.length) + 16, fev = roomFor(TAU * (ring.radius + fw / 2), fw, 68, fresh.length);
    spaceOut(fl, Math.min(0.6 * fev, Math.max(PLANET_GAP, 0.45 * fev)));
    const rho = fl.map((l) => Math.hypot(l.x, l.z)), past = rho.map((r) => !!b2 && r > b2.in), split = past.some((p) => p) && past.some((p) => !p);
    const parts = split ? [ring, { ...ring, part: 1 }] : [ring];
    if (split) rings.push(parts[1]);
    parts.forEach((P, j) => { let s = 0, c = 0; rho.forEach((r, k) => { if ((split && past[k]) === !!j) { s += r; c++; } }); P.count = c; if (c) P.radius = s / c; });
    fl.forEach((l, k) => {
      const q = rotY(rotX(l, ring.incl), ring.asc);
      nodes.push({ path: fresh[k], ring: ri + (split && past[k] ? 1 : 0), th: Math.atan2(l.z, l.x), l, x: q.x, y: q.y, z: q.z, fresh: true });
      outerMax = Math.max(outerMax, Math.hypot(l.x, l.z) + 20);
    });
  }
  const outerIn = outs.length > MID ? outerNear : outerMax;
  if (b2) outerMax = Math.max(outerMax, b2.out);
  return { nodes, rings, rmax, outerMax, outerIn, belt2: b2, grow, spr, capped };
}

const PLANET_GAP = 32;
function roomFor(l, w, h, n) {
  n = Math.max(1, n);
  const a = Math.min(w, h), b = Math.max(w, h);
  let d = Math.cbrt((l * a * b) / n);
  if (d > a) d = Math.sqrt((l * b) / n);
  if (d > b) d = l / n;
  return d;
}
function spaceOut(L, dmin) {
  const n = L.length;
  if (n < 2 || !(dmin > 0)) return;
  const d2 = dmin * dmin, iv = 1 / dmin, rho = new Float64Array(n), G = new Map();
  let ym = 0;
  for (let i = 0; i < n; i++) { rho[i] = Math.hypot(L[i].x, L[i].z); ym = Math.max(ym, Math.abs(L[i].y)); }
  const wy = Math.min(1, ym / dmin);
  for (let it = 0; it < 10; it++) {
    G.clear();
    for (let i = 0; i < n; i++) {
      const a = L[i], k = (Math.floor(a.x * iv) * 73856093) ^ (Math.floor(a.y * iv) * 19349663) ^ (Math.floor(a.z * iv) * 83492791), c = G.get(k);
      if (c) c.push(i); else G.set(k, [i]);
    }
    let moved = 0;
    for (let i = 0; i < n; i++) {
      const a = L[i], cx = Math.floor(a.x * iv), cy = Math.floor(a.y * iv), cz = Math.floor(a.z * iv);
      for (let dx = -1; dx <= 1; dx++) for (let dy = -1; dy <= 1; dy++) for (let dz = -1; dz <= 1; dz++) {
        const c = G.get(((cx + dx) * 73856093) ^ ((cy + dy) * 19349663) ^ ((cz + dz) * 83492791));
        if (c) for (const j of c) {
          if (j <= i) continue;
          const b = L[j], ex = a.x - b.x, ey = a.y - b.y, ez = a.z - b.z, q = ex * ex + ey * ey + ez * ez;
          if (q >= d2) continue;
          const h = Math.sqrt(q), ov = (dmin - h) * 0.5 + 0.01, rr = Math.hypot(a.x, a.z) || 1, tx = -a.z / rr, tz = a.x / rr;
          let pt = ex * tx + ez * tz, py = ey * wy, m = Math.hypot(pt, py);
          if (m < 0.3 * h || m < 1e-9) { pt = pt < 0 || (pt === 0 && (i + j) & 1) ? -1 : 1; py = 0; m = 1; }
          pt *= ov / m; py *= ov / m;
          a.x += tx * pt; a.z += tz * pt; a.y += py; b.x -= tx * pt; b.z -= tz * pt; b.y -= py; moved++;
        }
      }
    }
    for (let i = 0; i < n; i++) { const a = L[i], h = Math.hypot(a.x, a.z); if (h > 1e-9) { a.x *= rho[i] / h; a.z *= rho[i] / h; } if (a.y > ym) a.y = ym; else if (a.y < -ym) a.y = -ym; }
    if (!moved) break;
  }
}
function wheelScroll(el) {
  let to = null, raf = 0, last = null, t0 = 0;
  try { el.classList.add('rn-wglide'); } catch {   }
  const stop = () => { to = null; last = null; if (raf) cancelAnimationFrame(raf); raf = 0; };
  const step = (now) => {
    raf = 0;
    if (to === null) return;
    if (last !== null && Math.abs(el.scrollTop - last) > 2) { stop(); return; }
    const dt = Math.min(50, Math.max(1, now - (t0 || now - 16))); t0 = now;
    const d = to - el.scrollTop, a = Math.abs(d);
    if (a < 0.75) { el.scrollTop = to; stop(); return; }
    el.scrollTop += Math.sign(d) * Math.max(Math.min(a, 1), a * (1 - Math.exp(-dt / 65)));
    last = el.scrollTop;
    if (Math.abs(to - last) >= a - 0.01) { stop(); return; }
    raf = requestAnimationFrame(step);
  };
  el.addEventListener('wheel', (e) => {
    const max = el.scrollHeight - el.clientHeight;
    if (max <= 0 || e.ctrlKey) return;
    const dy = e.deltaY * (e.deltaMode === 1 ? 16 : e.deltaMode === 2 ? el.clientHeight : 1);
    to = Math.max(0, Math.min(max, (to === null ? el.scrollTop : to) + dy));
    if (last === null) last = el.scrollTop;
    if (!raf) { t0 = 0; raf = requestAnimationFrame(step); }
    e.preventDefault(); e.stopPropagation();
  }, { passive: false });
}
function makeBelt(R, c, nb, ns, sk = 0.4) {
  const B = () => (R() + R() + R() - 1.5) / 1.5, w0 = -BELT_SPIN * SPIN;
  const g1 = c - 0.075, g2 = c + 0.1, gap = (r) => Math.abs(r - g1) < 0.014 || Math.abs(r - g2) < 0.012;
  const at = (f) => { let r = f(); for (let k = 0; k < 4 && gap(r) && R() < 0.85; k++) r = f(); return r; };
  const kind = (pb) => { const q = R(); return q > 0.986 ? 2 : q > pb ? 1 : 0; }, pace = () => 0.92 + 0.16 * R();
  const rock = (r, big, al, a0, sp, y) => {
    const z = Math.max(0, Math.min(1, (r - c + 0.3) / 0.6)), q = R();
    const b = { r, a0, y: y === undefined ? B() * 0.065 : y, w: w0 * Math.pow(r / 1.45, -1.5) * sp, e: 0.035 * R() * R(), pe: R() * TAU, yi: R() * 0.045,
      al, big, tone: q < 0.62 - 0.42 * z ? 0 : q > 0.96 - 0.22 * z ? 2 : 1, s: big === 2 ? 1 : 0.78 + 0.44 * R(), u: R(), sk: (r - c) * 1.4 };
    b.pc = Math.cos(b.pe); b.ps = Math.sin(b.pe); return b;
  };
  const rocks = [], fam = Math.round(nb * 0.1);
  for (let i = 0; i < nb - fam; i++) { const k = kind(0.88); rocks.push(rock(at(() => c + B() * 0.22), k, (k ? 0.45 : 0.27) + R() * 0.26 + (k === 2 ? 0.1 : 0), R() * TAU, pace())); }
  for (let left = fam; left > 0;) {
    const m = Math.min(left, 40 + Math.floor(R() * 70)), r0 = at(() => c + B() * 0.17), a0 = R() * TAU, arc = 0.08 + 0.18 * R(), s0 = pace(), y0 = B() * 0.04;
    for (let i = 0; i < m; i++) { const k = kind(0.85); rocks.push(rock(r0 + B() * 0.015, k, (k ? 0.5 : 0.33) + R() * 0.26, a0 + B() * arc, s0 * (1 + B() * 0.006), y0 + B() * 0.025)); }
    left -= m;
  }
  for (let i = 0; i < ns; i++) { const k = kind(0.94); rocks.push(rock(at(() => c + 0.01 + B() * sk), k, (k ? 0.32 : 0.15) + R() * 0.2, R() * TAU, pace())); }
  const D = new Float32Array(1024), p1 = R() * TAU, p2 = R() * TAU, p3 = R() * TAU;
  for (let i = 0; i < 1024; i++) {
    const a = (i / 1024) * TAU, f = 0.5 + 0.5 * (0.5 * Math.sin(2 * a + p1) + 0.32 * Math.sin(3 * a + p2) + 0.18 * Math.sin(5 * a + p3)), k = Math.max(0, Math.min(1, (f - 0.2) / 0.6));
    D[i] = 0.3 + 0.7 * k * k * (3 - 2 * k);
  }
  for (const b of rocks) b.d = D[((b.a0 + b.sk) * (1024 / TAU)) & 1023];
  const n = rocks.length;
  return { rocks, c, dc: 0, D, wm: w0 * Math.pow(c / 1.45, -1.5), X: new Float32Array(n), Y: new Float32Array(n), S: new Float32Array(n), K: new Uint8Array(n), cnt: new Uint16Array(91), ord: new Uint16Array(n) };
}
function makeRogues(R, n) {
  const w0 = -BELT_SPIN * SPIN, out = [];
  for (let i = 0; i < n; i++) {
    const r = 0.55 + 4.0 * Math.pow(R(), 0.9), inc = (R() < 0.14 ? 0.9 + 0.55 * R() : 0.08 + 0.85 * R()) * (R() < 0.5 ? 1 : -1);
    const node = R() * TAU, pe = R() * TAU, k = R(), big = R() > 0.78;
    out.push({ r, a0: R() * TAU, w: (R() < 0.35 ? -1 : 1) * 0.5 * w0 * Math.pow(r / 1.45, -1.5) * (0.7 + 0.6 * R()), e: 0.04 + 0.2 * R(), pc: Math.cos(pe), ps: Math.sin(pe),
      si: Math.sin(inc), ci: Math.cos(inc), sn: Math.sin(node), cn: Math.cos(node), al: 0.42 + 0.46 * R(), big, tone: k < 0.4 ? 0 : k < 0.75 ? 1 : 2 });
  }
  return out;
}
function yawToRight(p) { return Math.atan2(p.z, p.x); }
function shortTurn(from, to) { const d = ((to - from + Math.PI) % (2 * Math.PI) + 2 * Math.PI) % (2 * Math.PI) - Math.PI; return from + d; }

const NOTE_CHUNK_MIN = 3000, NOTE_PIECE_FIRST = 1200, NOTE_PIECE_MS = 6, NOTE_PIECE_LO = 400, NOTE_PIECE_HI = 12000, NOTE_TALL = 30000, BOX_SLICE_N = 24;
const CHART_FIRST_MS = 220;
const HTML_BLOCK = /<(\/?)(div|details|section|article|aside|table|ul|ol|blockquote|figure|center|nav|header|footer|main|form|fieldset|pre|style|script)\b[^>]*?(\/?)>/gi;
function noteSeams(text) {
  if (typeof text !== 'string' || text.length < NOTE_CHUNK_MIN) return [];
  if (/^ {0,3}\[[^\]\n]+\]:[ \t]*\S/m.test(text) || /\[\^[^\]\n]+\]/.test(text)) return [];
  const lines = text.split('\n'), seams = [];
  let pos = 0, fence = null, math = false, cmt = false, hc = false, html = 0, list = false, blank = false, fm = /^---[ \t]*\r?$/.test(lines[0]);
  for (let k = 0; k < lines.length; k++) {
    const ln = lines[k], at = pos, was = blank; pos += ln.length + 1; blank = !/\S/.test(ln);
    if (fm) { if (k && /^(---|\.\.\.)[ \t]*\r?$/.test(ln)) { fm = false; blank = true; list = false; } continue; }
    if (fence) { const m = /^[ \t]*(`{3,}|~{3,})[ \t]*\r?$/.exec(ln); if (m && m[1][0] === fence[0] && m[1].length >= fence.length) fence = null; continue; }
    if (!blank && ln[0] !== ' ' && ln[0] !== '\t') {
      const item = /^([-*+]|\d{1,9}[.)])[ \t]/.test(ln), head = /^#{1,6}[ \t]/.test(ln);
      if (k && !math && !cmt && !hc && html <= 0) {
        if (was) { if (!(item && list)) seams.push({ at, join: false }); }
        else if (item && list) seams.push({ at, join: true });
        else if (head) seams.push({ at, join: false });
      }
      if (item) list = true; else if (was || head) list = false;
    }
    const fo = /^[ \t]*(`{3,}[^`]*|~{3,}.*)$/.exec(ln.replace(/\r$/, ''));
    if (fo) { fence = /^[`~]+/.exec(fo[1])[0]; continue; }
    if ((ln.split('$$').length - 1) % 2) math = !math;
    if ((ln.split('%%').length - 1) % 2) cmt = !cmt;
    hc = ln.lastIndexOf('<!--') > ln.lastIndexOf('-->') || (hc && !ln.includes('-->'));
    for (const m of ln.matchAll(HTML_BLOCK)) if (!m[3]) html = Math.max(0, html + (m[1] ? -1 : 1));
  }
  return seams;
}
function seamAfter(seams, from, want, lo = 0) {
  for (let j = lo; j < seams.length; j++) if (seams[j].at > from && seams[j].at - from >= want) return j;
  return -1;
}
const CHART_ANY = /^[ \t>]*(?:[-*+][ \t]+)?(`{3,}|~{3,})[ \t]*mermaid\b/im;
function hasChart(text) { return typeof text === 'string' && CHART_ANY.test(text); }
function noteCharts(text) {
  if (!hasChart(text)) return [];
  const lines = text.split('\n'), out = [];
  let pos = 0, fence = null, open = null, fm = /^---[ \t]*\r?$/.test(lines[0]);
  for (let k = 0; k < lines.length; k++) {
    const ln = lines[k].replace(/\r$/, ''), at = pos; pos += lines[k].length + 1;
    if (fm) { if (k && /^(---|\.\.\.)[ \t]*$/.test(ln)) fm = false; continue; }
    if (fence) {
      const m = /^[ \t]*(`{3,}|~{3,})[ \t]*$/.exec(ln);
      if (m && m[1][0] === fence[0] && m[1].length >= fence.length) {
        if (open) { const to = Math.min(text.length, pos); out.push({ from: open.at, to, src: text.slice(open.at, to) }); }
        fence = null; open = null;
      }
      continue;
    }
    const fo = /^([ \t]*)(`{3,}[^`]*|~{3,}.*)$/.exec(ln);
    if (fo) { fence = /^[`~]+/.exec(fo[2])[0]; open = /^ {0,3}(`{3,}|~{3,})[ \t]*mermaid[ \t]*$/i.test(ln) ? { at } : null; }
  }
  if (!out.length) return out;
  let rest = '', from = 0;
  for (const c of out) { rest += text.slice(from, c.from); from = c.to; }
  rest += text.slice(from);
  if (/^ {0,3}\[[^\]\n]+\]:[ \t]*\S/m.test(rest) || /\[\^[^\]\n]+\]/.test(rest)) return [];
  return out;
}
const XY_ZW = /[​-‏⁠-⁤﻿]/g;
const XY_INK = '#131300';
const XY_W = [274, 284, 392, 591, 539, 818, 800, 230, 302, 302, 417, 684, 217, 400, 217, 390, 550, 550, 550, 550, 550, 550, 550, 550, 550, 550, 217, 217, 684, 684, 684, 448, 955, 645, 573, 619, 701, 506, 488, 686, 710, 266, 357, 580, 471, 898, 748, 754, 560, 754, 598, 531, 524, 687, 621, 934, 590, 553, 570, 302, 379, 302, 684, 415, 268, 509, 588, 462, 589, 523, 313, 589, 566, 242, 242, 497, 242, 861, 566, 586, 588, 589, 348, 424, 339, 566, 479, 723, 459, 484, 452, 302, 239, 302, 684];
const xyW = (s, f) => { let w = 0; for (const ch of s) { const c = ch.charCodeAt(0); w += c >= 32 && c < 127 ? XY_W[c - 32] : 600; } return w * f / 1000; };
const xyH = (f) => Math.round(f * 1.0791) + Math.round(f * 0.251);
const XY_PALETTE = ['#ECECFF', '#8493A6', '#FFC3A0', '#DCDDE1', '#B8E994', '#D1A36F', '#C3CDE6', '#FFB6C1', '#496078', '#F8F3E3'];
const xyEsc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const xyNum = (n) => String(+n.toFixed(3));
function xyTicks(lo, hi, count) {
  if (!(hi > lo)) return [];
  const s0 = (hi - lo) / count, pw = Math.floor(Math.log10(s0)), er = s0 / Math.pow(10, pw);
  const step = (er >= Math.sqrt(50) ? 10 : er >= Math.sqrt(10) ? 5 : er >= Math.sqrt(2) ? 2 : 1) * Math.pow(10, pw), out = [];
  for (let k = Math.ceil(lo / step - 1e-9); k * step <= hi + 1e-9 && out.length < 60; k++) out.push(+(k * step).toFixed(10));
  return out;
}
const XY_NS = 'http://www.w3.org/2000/svg';
const xyAttrs = (o) => Object.keys(o).map((k) => ` ${k}="${xyEsc(o[k])}"`).join('');
function xyOut(n) {
  const [tag, a, text, kids] = n;
  return `<${tag}${xyAttrs(a)}` + (text === undefined && !kids ? '/>' : `>${text === undefined ? '' : xyEsc(text)}${(kids || []).map(xyOut).join('')}</${tag}>`);
}
function xyNode(n) {
  const [tag, a, text, kids] = n, e = document.createElementNS(XY_NS, tag);
  for (const k of Object.keys(a)) e.setAttribute(k, a[k]);
  if (text !== undefined) e.textContent = text;
  for (const c of kids || []) e.appendChild(xyNode(c));
  return e;
}
function chartSvg(src, measure) { const t = chartTree(src, measure); return t ? xyOut(['svg', t.root, undefined, t.kids]) : null; }
let PLUGIN_CHARTS = false;
function chartEl(src, measure) { const t = chartTree(src, measure); return t ? xyNode(['svg', t.root, undefined, t.kids]) : null; }
function chartTree(src, measure) { try { return chartTreeOf(src, measure); } catch (e) { return null; } }
function chartTreeOf(src, measure) {
  if (typeof src !== 'string' || src.length > 200000) return null;
  const lines = src.replace(/\r/g, '').split('\n');
  let a = 0, b = lines.length;
  if (/^[ \t]*(`{3,}|~{3,})[ \t]*mermaid[ \t]*$/i.test(lines[0])) a = 1;
  while (b > a && !/\S/.test(lines[b - 1])) b--;
  if (b > a && /^[ \t]*(`{3,}|~{3,})[ \t]*$/.test(lines[b - 1])) b--;
  let init = null, head = false, title = null, cats = null, yAxis = null;
  const series = [];
  for (let k = a; k < b; k++) {
    const ln = lines[k].trim();
    let m;
    if (!ln) continue;
    if (ln.startsWith('%%')) {
      if ((m = /^%%\{\s*init\s*:([\s\S]*)\}%%$/.exec(ln))) { if (init) return null; init = JSON.parse(m[1]); } else if (ln.startsWith('%%{')) return null;
      continue;
    }
    if (!head) { if (ln !== 'xychart-beta') return null; head = true; continue; }
    if ((m = /^title\s+"([^"]*)"$/.exec(ln))) { if (title !== null) return null; title = m[1]; continue; }
    if ((m = /^x-axis\s*\[(.*)\]$/.exec(ln))) {
      if (cats) return null;
      if (m[1].includes('"')) {
        if (m[1].replace(/"[^"]*"/g, '').replace(/[\s,]/g, '')) return null;
        cats = [...m[1].matchAll(/"([^"]*)"/g)].map((q) => q[1]);
      } else cats = m[1].split(',').map((s) => s.trim());
      continue;
    }
    if ((m = /^y-axis(?:\s+"([^"]*)")?(?:\s+(-?\d+(?:\.\d+)?)\s*-->\s*(-?\d+(?:\.\d+)?))?$/.exec(ln))) {
      if (yAxis) return null;
      yAxis = { title: m[1] || '', lo: m[2] === undefined ? null : +m[2], hi: m[3] === undefined ? null : +m[3] }; continue;
    }
    if ((m = /^line\s*(?:"[^"]*"\s*)?\[([^\]]*)\]$/.exec(ln))) {
      const v = m[1].split(',').map((s) => (s.trim() === '' ? NaN : +s));
      if (v.some((x) => !Number.isFinite(x))) return null;
      series.push(v); continue;
    }
    return null;
  }
  const N = cats ? cats.length : 0;
  if (!head || N < 2 || !series.length || series.length > XY_PALETTE.length || series.some((v) => v.length !== N)) return null;
  const only = (o, ks) => o === undefined || (!!o && typeof o === 'object' && !Array.isArray(o) && Object.keys(o).every((q) => ks.includes(q)));
  if (init !== null && !(only(init, ['xyChart', 'themeVariables']) && only(init.xyChart, ['height', 'width', 'xAxis']) && only((init.xyChart || {}).xAxis, ['showTick', 'labelFontSize']) &&
    only(init.themeVariables, ['xyChart']) && only((init.themeVariables || {}).xyChart, ['plotColorPalette', 'backgroundColor']))) return null;
  const cfg = (init && init.xyChart) || {}, xa = cfg.xAxis || {}, th = ((init && init.themeVariables) || {}).xyChart || {};
  if (xa.showTick !== false) return null;
  const W = cfg.width === undefined ? 700 : +cfg.width, H = cfg.height === undefined ? 500 : +cfg.height, lf = xa.labelFontSize === undefined ? 14 : +xa.labelFontSize;
  if (!(W >= 200 && W <= 2000 && H >= 150 && H <= 2000 && lf >= 6 && lf <= 40)) return null;
  const colour = /^#[0-9a-f]{3,8}$/i;
  let pal = XY_PALETTE;
  if (th.plotColorPalette !== undefined) { pal = String(th.plotColorPalette).split(',').map((s) => s.trim()); if (!pal.every((c) => colour.test(c))) return null; }
  let bg = 'white';
  if (th.backgroundColor !== undefined) { if (th.backgroundColor !== 'transparent' && !colour.test(th.backgroundColor)) return null; bg = th.backgroundColor; }
  let lo = yAxis && yAxis.lo !== null ? yAxis.lo : Infinity, hi = yAxis && yAxis.hi !== null ? yAxis.hi : -Infinity;
  if (lo === Infinity) for (const v of series) for (const x of v) { if (x < lo) lo = x; if (x > hi) hi = x; }
  if (!(hi > lo)) return null;
  const ticks = xyTicks(lo, hi, 10), yTitle = yAxis ? yAxis.title : '';
  if (!ticks.length) return null;
  const memo = new Map(), mw = (s, f) => {
    const k = f + '|' + s;
    let w = memo.get(k);
    if (w === undefined) { w = measure ? measure(s, f) : 0; if (!(w > 0)) w = xyW(s, f); memo.set(k, w); }
    return w;
  };
  const hm = new Map(), mh = (f) => {
    let h = hm.get(f);
    if (h === undefined) { h = measure ? measure('Hg', f, 'h') : 0; if (!(h > 0)) h = xyH(f); hm.set(f, h); }
    return h;
  };
  const titleBand = title ? mh(20) + 20 : 0, axisB = H - (mh(lf) + 11), axisBot = axisB - 1, pad = mh(14) / 2;
  const top = titleBand + pad, bot = axisBot - pad;
  if (bot - top < 40) return null;
  const axisX = (yTitle ? mh(16) + 10 : 0) + Math.max(...ticks.map((t) => mw(String(t), 14))) + 16;
  const shown = [];
  let wide = 0;
  cats.forEach((c, i) => {
    const s = c.replace(XY_ZW, ''), t = s.trim(), w = mw(s, lf);
    if (w > wide) wide = w;
    if (t) shown.push({ i, t, w: mw(t, lf) });
  });
  const p = Math.min(wide / 2, 0.2 * (W - axisX - 1)), left = axisX + 1 + p, right = W - p;
  if (right - left < 60) return null;
  const step = (right - left) / (N - 1), px = (i) => left + i * step, py = (v) => bot - ((v - lo) / (hi - lo)) * (bot - top);
  for (let j = 1; j < shown.length; j++) if (px(shown[j].i) - shown[j].w / 2 < px(shown[j - 1].i) + shown[j - 1].w / 2 + 4) return null;
  const text = (x, y, size, base, anchor, s, rot) => ['text', { x: '0', y: '0', fill: XY_INK, 'font-size': String(size), 'dominant-baseline': base, 'text-anchor': anchor, transform: `translate(${xyNum(x)}, ${xyNum(y)}) rotate(${rot || 0})` }, s];
  const line = (d) => ['path', { d, fill: 'none', stroke: XY_INK, 'stroke-width': '2' }];
  const group = (cls, kids) => ['g', { class: cls }, undefined, kids];
  const plot = series.map((v, j) => {
    let d = '';
    for (let i = 0; i < N; i++) d += (i ? 'L' : 'M') + xyNum(px(i)) + ',' + xyNum(py(v[i]));
    return group('line-plot-' + j, [['path', { d, fill: 'none', stroke: pal[j % pal.length], 'stroke-width': '2' }]]);
  });
  const main = [['rect', { width: xyNum(W), height: xyNum(H), class: 'background', fill: bg }]];
  if (title) main.push(group('chart-title', [text(W / 2, titleBand / 2, 20, 'middle', 'middle', title)]));
  main.push(group('plot', plot),
    group('bottom-axis', [group('axis-line', [line(`M ${xyNum(axisX + 1)},${xyNum(axisB)} L ${xyNum(W)},${xyNum(axisB)}`)]), group('label', shown.map((c) => text(px(c.i), axisB + 6, lf, 'text-before-edge', 'middle', c.t)))]));
  const down = ticks.slice().reverse();
  const side = [group('axisl-line', [line(`M ${xyNum(axisX)},${xyNum(titleBand)} L ${xyNum(axisX)},${xyNum(axisBot)}`)]),
    group('label', down.map((t) => text(axisX - 11, py(t), 14, 'middle', 'end', String(t)))),
    group('ticks', down.map((t) => line(`M ${xyNum(axisX - 1)},${xyNum(py(t))} L ${xyNum(axisX - 6)},${xyNum(py(t))}`)))];
  if (yTitle) side.push(group('title', [text(5, (titleBand + axisBot) / 2, 16, 'text-before-edge', 'middle', yTitle, 270)]));
  main.push(group('left-axis', side));
  return { root: { width: '100%', style: `max-width: ${xyNum(W)}px;`, viewBox: `0 0 ${xyNum(W)} ${xyNum(H)}`, role: 'graphics-document document', 'aria-roledescription': 'xychart' }, kids: [group('main', main)] };
}

class NetworkView extends ItemView {
  constructor(leaf, plugin) {
    super(leaf);
    this.plugin = plugin;
    this.nodes = []; this.edges = []; this.rings = []; this.byPath = new Map();
    this.yaw = 0.7; this.pitch = REST_PITCH; this.zoom = 1; this.spin = 0; this.shift = 0; this.aim = null;
    this.suggTok = 0; this.suggT = 0; this.suggRows = []; this.suggAt = -1;
    this.hover = null; this.query = ''; this.raf = 0; this.mouse = { x: -1, y: -1 };
    this.shown = null; this.fly = null; this.boxToken = 0;
    this.tour = null; this.idleAt = performance.now();
    this.moons = []; this.cardEls = new Map();
    this.ripples = []; this.rippleQ = []; this.rippleGap = 2000; this.lastRipple = 0; this.meteors = [];
    this.focus = null; this.zoomTo = null; this.labelHits = []; this.hoverMoon = null;
    this.press = null; this.userStars = []; this.living = [];
    this.novas = []; this.remnants = []; this.nextNova = 0; this.nova = null; this.blasts = [];
    this.holeSprite = null; this.visitor = null; this.nextVisitor = 0; this.holes = []; this.frameNo = 0;
    this.rockets = []; this.flashes = []; this.rocks = []; this.gEnd = { px: -1e4, py: -1e4, r: 0, capY: 53, path: '', color: C.sand };
    this.act = { last: null, win: [], wh: 0, flood: null, cap: null, pend: new Map(), queue: [], held: [], heldAt: 0, delT: 0, fade: new Map(), mod: new Map(), typed: null, load: 0, seq: 0, heat: 0, heatAt: 0, scope: null, work: 0, workAt: 0, ambAt: 0 };
    const R = rng(7), B = () => (R() + R() + R() - 1.5) / 1.5;
    const K = rng(71);
    this.dust = Array.from({ length: 650 }, () => {
      const r = 0.22 + 1.2 * Math.sqrt(R()), big = R() > 0.92;
      return { r, a0: R() * TAU, y: B() * 0.16, w: (0.6 + 0.8 * R()) * 1.1e-5 / (0.5 + r), al: (big ? 0.22 : 0.1) + Math.pow(R(), 1.6) * 0.36, big };
    }).filter((d) => { const k = K(); return d.r >= 0.6 && (d.r >= 1.2 || k < 1 / 3); });
    this.belt = makeBelt(R, 1.53, BELT1_BAND, BELT1_SKIRT, 0.25);
    this.deep = Array.from({ length: 320 }, () => {
      const u = R() * 2 - 1, ph = R() * TAU, s = Math.sqrt(1 - u * u), r = 1.25 + 1.6 * R();
      return { x: s * Math.cos(ph) * r, y: u * r * 0.7, z: s * Math.sin(ph) * r, al: 0.12 + 0.4 * Math.pow(R(), 2), warm: R() < 0.25 };
    });
    this.rogue = ROGUE_N ? makeRogues(rng(29), ROGUE_N) : null;
    this.tidyAt = performance.now() + TIDY_MS; this.tidyN = 0;
    this.intro = null; this.editing = false; this.views = {}; this.ftimes = [];
    this.scopes = [{ kind: 'root', name: '', prefix: '', tagp: '' }]; this.palette = [C.text]; this.big = false; this.quota = Infinity;
  }
  getViewType() { return VIEW; }
  getDisplayText() { return 'Galaxy Vault'; }
  getIcon() { return 'globe'; }
  getState() { const s = (super.getState && super.getState()) || {}; if (this.shown && this.shown !== this.hub) s.note = this.shown; return s; }
  async setState(state, result) { if (state && typeof state.note === 'string' && state.note) { this.wantNote = state.note; this.wantNoteN = 0; this.restoreNote(); } return super.setState(state, result); }
  restoreNote() {
    clearTimeout(this.wantNoteT); this.wantNoteT = 0;
    const p = this.wantNote; if (!p || this.closed) return;
    if (this.intro || !this.byPath || !this.byPath.size) { if (++this.wantNoteN < 75) this.wantNoteT = setTimeout(() => this.restoreNote(), 400); else this.wantNote = null; return; }
    this.wantNote = null;
    if (!this.shown && this.byPath.has(p)) { try { const r = this.showNote(p, false); if (r && r.catch) r.catch(() => {}); } catch {   } }
  }
  keepLayout() { try { this.app.workspace.requestSaveLayout(); } catch {   } }

  note(line) { this.plugin.diag(line); }
  fail(where, e) {
    this.note(`ERROR in ${where}: ${e && e.stack ? e.stack.split('\n').slice(0, 3).join(' | ') : e}`);
    console.error(`Galaxy Vault: ${where}`, e);
    if (!this.errEl) { this.errEl = this.contentEl.appendChild(document.createElement('div')); this.errEl.className = 'rn-error'; }
    this.errEl.textContent = `Galaxy Vault hit a problem in ${where}: ${e && e.message ? e.message : e}. The developer console (Ctrl+Shift+I) has the details.`;
  }

  async onOpen() {
    this.closed = false;
    try {
      const el = this.contentEl; el.empty(); el.addClass('rho-network-view');
      this.boot = null;
    } catch { this.boot = null; }
    if (this.closed) return;
    await this.graphLoad();
    if (this.closed) return;
    try { this.open0(); } catch (e) { this.fail('opening', e); }
  }
  dawnCards() {
    this.dawnOn = false;
    const kids = this.colEls(), d0 = this.intro ? 0.9 : 0.25, all = [...kids];
    kids.forEach((k, i) => k.style.setProperty('--rn-d', `${(d0 + i * 0.28).toFixed(2)}s`));
    for (const e of [this.topEl, this.baseEl]) if (e) { e.style.setProperty('--rn-d', `${d0.toFixed(2)}s`); all.push(e); }
    if (this.cfoot) { this.cfoot.style.setProperty('--rn-d', `${(d0 + kids.length * 0.28).toFixed(2)}s`); all.push(this.cfoot); }
    this.contentEl.removeClass('rn-dawn');
    setTimeout(() => { for (const k of all) k.style.removeProperty('--rn-d'); }, 1200 + d0 * 1000 + (kids.length + 1) * 280 + 300);
  }
  cardIn(el) {
    if (this.dawnOn || !el.classList.contains('rn-hidden')) { el.classList.remove('rn-hidden'); return; }
    this.flip(() => { el.classList.add('rn-new'); el.classList.remove('rn-hidden'); }, el);
    void el.offsetHeight; el.classList.remove('rn-new');
  }
  bootOut() {
    const B = this.boot; this.boot = null;
    if (!B) return;
    B.classList.add('out'); setTimeout(() => B.remove(), 1400);
  }
  open0() {
    const el = this.contentEl;
    if (this.boot) { for (const c of Array.from(el.childNodes)) if (c !== this.boot) el.removeChild(c); } else el.empty();
    el.addClass('rho-network-view');
    el.tabIndex = 0;
    this.note('opening');
    this.canvas = el.appendChild(document.createElement('canvas'));
    this.ctx = this.canvas.getContext('2d');
    this.ui(el);
    this.loadViews();
    this.build();
    this.note(`built: ${this.nodes.length} notes, ${this.edges.length} links`);
    this.loadStars();
    this.loadNovas();
    this.editing = this.loadFlag('edit');
    this.syncEditBtn();
    this.intro = null;
    if (this.plugin.wantWelcome) { this.plugin.wantWelcome = false; this.wantWel = true; }
    if (!this.intro) { this.zoom = INTRO_ZOOM; this.openOut = true; this.welcomeSoon(); }
    this.dawnOn = false;
    this.paintTheme();
    this.plugin.views.add(this);
    this.setMoons(this.plugin.hub.allMoons());
    this.mountCards();
    this.registerInterval(window.setInterval(() => this.drawWidgets(), 60000));
    this.registerInterval(window.setInterval(() => this.graphPoll(), 5000));

    const md = (f) => f && f.extension === 'md';
    this.registerEvent(this.app.vault.on('create', (f) => { if (md(f)) { this.activity('create', f.path); this.soon(); this.wSoon(f.path); } }));
    this.registerEvent(this.app.vault.on('delete', (f) => { if (md(f)) { if (f.path === this.shown) this.closeNote(); else if (f.path === this.pinPath) this.dropPin(); this.activity('delete', f.path); this.soon(); this.wSoon(f.path); } }));
    this.registerEvent(this.app.vault.on('rename', (f, old) => {
      if (!md(f)) return;
      if (old === this.shown) { this.shown = f.path; if (this.edit) this.edit.path = f.path; this.boxHead(); }
      if (old === this.pinPath) this.pinPath = f.path;
      if (this.views[old]) { this.views[f.path] = (this.views[f.path] || 0) + this.views[old]; delete this.views[old]; this.saveViews(); }
      this.activity('rename', f.path, old);
      this.soon(); this.wSoon(f.path, old);
    }));
    this.registerEvent(this.app.vault.on('modify', (f) => {
      if (f.path === this.shown && this.edit && this.edit.path === f.path) this.editChanged(f).catch(() => {});
      else if (f.path === this.shown) { clearTimeout(this.reboxT); this.reboxT = setTimeout(() => this.renderBox(false), 400); }
      if (md(f)) { if (!this.act.mod.has(f.path)) this.act.mod.set(f.path, this.noteSig(f.path)); this.activity('modify', f.path); this.wSoon(f.path); }
    }));
    this.registerEvent(this.app.metadataCache.on('resolved', () => { this.wRes = (this.wRes || 0) + 1; if (!this.sameLinks()) this.soon(); }));
    this.registerEvent(this.app.metadataCache.on('changed', (f) => { if (md(f)) this.wSoon(f.path); }));
    this.registerEvent(this.app.workspace.on('file-open', (f) => { if (md(f)) { this.countView(f.path); this.wSoon(); } }));
    this.registerEvent(this.app.workspace.on('editor-change', (ed, info) => { const f = info && info.file; if (f) this.act.typed = { path: f.path, at: performance.now() }; }));

    this.ro = new ResizeObserver(() => { if (this.resize()) this.redraw(); if (this.cards) { this.cardsW(settingOf(this.plugin.settings, 'panelWidth')); this.fitBox(); } });
    this.ro.observe(el);
    this.resize();
    this.input(el);
    try { el.focus({ preventScroll: true }); } catch {   }
    let firstDrawn = false, failed = false;
    const rep = { n: 0, gs: 0, gmax: 0, slow: 0, js: 0, lt: 0, done: false };
    const loop = (t) => {
      if (this.closed) return;
      this.raf = requestAnimationFrame(loop);
      if (document.hidden || !el.isConnected || el.clientWidth < 2 || el.clientHeight < 2) { if (this.tour && !document.hidden) this.endTour(); return; }
      if (Math.abs(el.clientWidth - this.W) > 1 || Math.abs(el.clientHeight - this.H) > 1) this.resize();
      const rg = t - (this.rafT || t); this.rafT = t;
      if (rg > 3 && rg < 60) this.rafGap = this.rafGap ? this.rafGap * 0.97 + rg * 0.03 : rg;
      const Qp = settingOf(this.plugin.settings, 'quality');
      this.paceK = Qp === 'high' ? 1 : paceOf(Qp, this.rafGap || 16.7, document.hasFocus(), this.busy(t));
      this.paceN = (this.paceN || 0) + 1;
      if (this.paceN < this.paceK) return;
      this.paceN = 0;
      try {
        const a = performance.now();
        this.frame(t);
        this.lastCost = performance.now() - a;
        this.quality(this.lastCost, t);
        const zr = this.zRep || (this.zRep = { n: 0, gs: 0, gmax: 0, slow: 0, js: 0, lt: 0, told: 0 });
        if (this.zoomTo !== null && !this.intro) {
          if (zr.lt && t - zr.lt < 250) { const g = t - zr.lt; zr.n++; zr.gs += g; if (g > zr.gmax) zr.gmax = g; if (g > Math.max(25, (this.paceK || 1) * (this.rafGap || 16.7) * 1.5)) zr.slow++; }
          if (this.lastCost > zr.js) zr.js = this.lastCost; zr.lt = t;
        } else if (zr.lt && t - zr.lt > 1000) {
          if (zr.n >= 10 && zr.told < 8) { zr.told++; this.note(`zoom: ${zr.n} frames, ${(zr.gs / zr.n).toFixed(1)} ms apart on average, worst ${zr.gmax.toFixed(0)} ms, ${zr.slow} past 25 ms; the plugin's own worst ${zr.js.toFixed(0)} ms; zoom now ${this.zoom.toFixed(2)}`); }
          Object.assign(zr, { n: 0, gs: 0, gmax: 0, slow: 0, js: 0, lt: 0 });
        }
        if (performance.now() >= this.tidyAt) this.tidy(performance.now());
        if (!firstDrawn) { firstDrawn = true; this.note(`first frame drawn at ${Math.round(this.W)}×${Math.round(this.H)}, drawn at ${this.dpr.toFixed(2)}×`); }
        if (!rep.done) {
          if (this.intro && this.intro.t0) { if (rep.lt) { const g = t - rep.lt; rep.n++; rep.gs += g; if (g > rep.gmax) rep.gmax = g; if (g > Math.max(25, (this.paceK || 1) * (this.rafGap || 16.7) * 1.5)) rep.slow++; } if (this.lastCost > rep.js) rep.js = this.lastCost; rep.lt = t; }
          else if (rep.n) { rep.done = true; this.note(`opening: ${rep.n} frames, ${(rep.gs / rep.n).toFixed(1)} ms apart on average, worst ${rep.gmax.toFixed(0)} ms, ${rep.slow} past 25 ms; the plugin's own worst ${rep.js.toFixed(0)} ms`); }
        }
      } catch (e) { if (!failed) { failed = true; this.fail('drawing', e); } }
    };
    this.raf = requestAnimationFrame(loop);
    this.note('drawing loop started');
  }
  tidy(now) {
    if (this.intro || this.tour) { this.tidyAt = now + 60000; return; }
    this.tidyAt = now + TIDY_MS; this.tidyN = (this.tidyN || 0) + 1;
    const A = this.act, did = [];
    const cap = (m, n, what) => { if (m && m.size > n) { did.push(`${what} ${m.size}`); m.clear(); } };
    cap(this.glows, 40, 'glows'); cap(this.labelSprites, 200, 'labels');
    if (this.lines) { let gone = 0; for (const p of this.lines.keys()) if (!this.byPath.has(p)) { this.lines.delete(p); gone++; } if (gone) did.push(`first lines ${gone}`); }
    const trim = (name, n) => { const L = this[name]; if (L && L.length > n) { did.push(`${name} ${L.length}`); this[name] = L.slice(L.length - n); } };
    trim('rockets', 300); trim('flashes', 900); trim('rocks', 2500); trim('ripples', 200); trim('rippleQ', 200); trim('meteors', 60); trim('blasts', 60);
    if (A.win && A.wh) { A.win.splice(0, A.wh); A.wh = 0; }
    if (A.chat) for (const [p, c] of A.chat) if (c.s * Math.exp(-(now - c.at) / CHAT_TAU) < 0.3) A.chat.delete(p);
    this.userStars = this.userStars.filter((s) => Date.now() - s.born < 86400000);
    this.saveDust();
    this.ftimes.length = 0;
    if (this.skyMix && performance.now() - (this.skyMixAt || 0) > 20000) { this.skyMix = null; did.push('sky mix'); }
    if (this.bgl && !this.glOff && this.tidyN % 3 === 0) { this.dropGL(); did.push('graphics layer'); }
    const qd = this.qDrop, qWait = qd ? Math.min(3600000, 300000 * Math.pow(2, qd.n - 1)) : 0;
    if (settingOf(this.plugin.settings, 'quality') === 'balanced' && this.scale && A.load < 9 && (!qd || performance.now() - qd.at > qWait)) {
      const top = Math.max(2, window.devicePixelRatio || 1);
      if (this.dpr < top - 0.01) { this.scale = top; if (this.resize()) this.redraw(); did.push(`sharpness ${this.dpr.toFixed(2)}×`); }
    }
    this.note(`tidy ${this.tidyN}: ${did.length ? did.join(', ') : 'nothing had piled up'}`);
  }
  async onClose() { this.closed = true; try { this.flushEdit(); } catch {   } if (this.viewsT) { clearTimeout(this.viewsT); this.viewsT = null; this.saveViews(); } for (const k of ['reboxT', 'rebuildT', 'toastT', 'stirT', 'glideT', 'fitT']) clearTimeout(this[k]);
    this.welGone = true; clearTimeout(this.welT); this.settleDeletes(); this.plugin.views.delete(this); cancelAnimationFrame(this.raf); this.dropGL(); this.suggHide(); clearTimeout(this.wT); clearTimeout(this.setT); clearTimeout(this.legendT); if (this.ro) this.ro.disconnect(); if (this.cro) this.cro.disconnect(); if (this.demoT) this.demoT.forEach(clearTimeout); }

  ui(el) {
    const div = (cls, parent = el) => { const d = parent.appendChild(document.createElement('div')); d.className = cls; return d; };
    this.uiEl = el;
    const top = this.topEl = div('rn-top');
    const topL = div('rn-top-l', top), topM = div('rn-top-m', top), topR = div('rn-top-r', top);
    const title = div('rn-title', topL);
    title.textContent = '◎ GALAXY VAULT';
    const pv = title.appendChild(document.createElement('span')); pv.className = 'rn-pver'; pv.textContent = `v${(this.plugin.manifest && this.plugin.manifest.version) || ''}`;
    pv.onmouseenter = () => { const t = this.plugin.hub.tags(); pv.title = t.length ? t.join(' · ') : ''; };
    this.crumbEl = div('rn-crumbs', topL); this.crumbEl.classList.add('rn-hidden');
    this.q = topM.appendChild(document.createElement('input'));
    this.q.className = 'rn-query'; this.q.placeholder = 'Search notes  /'; this.q.spellcheck = false;
    this.qx = div('rn-qx', topM); this.qx.textContent = '✕'; this.qx.title = 'Clear (Esc)'; this.qx.classList.add('rn-hidden');
    this.qx.addEventListener('mousedown', (e) => e.preventDefault());
    this.qx.onclick = () => { this.q.value = ''; this.query = ''; this.qx.classList.add('rn-hidden'); this.suggHide(); this.q.focus(); };
    this.suggEl = div('rn-sugg', topM); this.suggEl.classList.add('rn-hidden');
    this.suggEl.addEventListener('mousedown', (e) => e.preventDefault());
    this.suggPv = div('rn-sugg-pv', topM); this.suggPv.classList.add('rn-hidden');
    this.suggPv.addEventListener('mousedown', (e) => e.preventDefault());
    this.clock = div('rn-live', topR);
    this.clock.title = 'The map follows your vault live: what changes shows as it happens';
    this.togEls = new Map();
    this.qtogEls = new Map();
    const qt = this.qtogs = div('rn-qtogs', topR);
    for (const [key, label, tip] of [['ringNames', 'RINGS', 'Ring names on/off'], ['nearNames', 'NAMES', 'Names of the planets near the mouse on/off']]) {
      const b = div('rn-tog', qt); b.textContent = label; b.title = tip;
      b.onclick = () => this.plugin.setSetting(key, !settingOf(this.plugin.settings, key));
      this.qtogEls.set(key, b);
    }
    for (const [label, tip, go] of [['VIEW', 'Viewing spot: everything else hidden (O; O or Esc to come back)', () => this.setLook(true)],
      ['TOUR', 'Cinematic tour: the camera drifts on its own (A; any key or click ends it)', () => this.startTour()],
      ['SHOT', 'Export clean PNG screenshot without UI', () => this.takeScreenshot()]]) {
      const b = div('rn-tog', qt); b.textContent = label; b.title = tip; b.onclick = go;
    }
    this.pauseBtn = div('rn-tog', qt); this.pauseBtn.textContent = 'PAUSE'; this.pauseBtn.title = 'Pause or resume galaxy motion (camera drag still works)';
    this.pauseBtn.onclick = () => this.togglePause();
    this.vmBtn = div('rn-tog', qt); this.vmBtn.textContent = 'VAULT'; this.vmBtn.title = 'Vault Manager: Quick Filter, Pinned Stars & Vault Health';
    this.vmBtn.onclick = () => (this.vmEl ? this.closeVaultMgr() : this.openVaultMgr());
    this.syncToggles();
    this.helpBtn = div('rn-tog rn-helpbtn', topR); this.helpBtn.textContent = '?'; this.helpBtn.title = 'How to use: the keys, and what you see (?)';
    this.helpBtn.onclick = () => this.toggleHelp();
    this.gearBtn = div('rn-gearbtn', topR);
    this.gearBtn.textContent = '⚙'; this.gearBtn.title = 'Settings (also in Obsidian\'s Settings, under Galaxy Vault)';
    this.gearBtn.onclick = () => (this.gear ? this.closeGear() : this.openGear());
    this.cards = div('rn-cards'); wheelScroll(this.cards);
    this.cfoot = div('rn-cfoot', this.cards);
    this.addBtn = div('rn-add', this.cfoot);
    this.addBtn.textContent = '+'; this.addBtn.title = 'Add a widget';
    this.addBtn.onclick = (e) => this.addMenu(e);
    this.addBtn.addEventListener('contextmenu', (e) => { e.preventDefault(); this.addMenu(e); });
    this.tuckBtn = div('rn-add rn-tuckbtn', this.cfoot);
    this.tuckBtn.onclick = () => {
      if (this.editTuck()) { this.editCards = !!this.tuckIs; this.saveFlag('editcards', this.editCards); }
      else { this.tuckHand = !this.tuckIs; this.saveFlag('tuck', this.tuckHand); }
      this.syncTuck();
    };
    this.tuckHand = this.loadFlag('tuck'); this.editCards = this.loadFlag('editcards'); this.tuckIs = null;
    this.hasCards = false;
    el.toggleClass('no-panel', true);
    this.cgrip = div('rn-cgrip'); this.cgrip.title = 'Drag to resize the cards · double-click to reset';
    this.cardsW(settingOf(this.plugin.settings, 'panelWidth'));
    if (typeof ResizeObserver === 'function') { this.cro = new ResizeObserver(() => this.gripH()); this.cro.observe(this.cards); }
    this.cgrip.addEventListener('mousedown', (e) => {
      if (e.button !== 0) return;
      e.preventDefault(); e.stopPropagation();
      const x0 = e.clientX, w0 = this.panelW;
      el.toggleClass('rn-psizing', true);
      const move = (ev) => { this.cardsW(w0 + ev.clientX - x0); this.fitBox(); };
      const up = () => {
        window.removeEventListener('mousemove', move); window.removeEventListener('mouseup', up);
        el.toggleClass('rn-psizing', false);
        this.plugin.setSetting('panelWidth', this.panelW);
      };
      window.addEventListener('mousemove', move); window.addEventListener('mouseup', up);
    });
    this.cgrip.addEventListener('dblclick', (e) => { e.preventDefault(); e.stopPropagation(); this.plugin.setSetting('panelWidth', DEFAULTS.panelWidth); });
    this.loopsEl = div('rn-loops'); this.loopsGone = this.loadGone(); this.workDue = true;

    this.box = div('rn-box');
    const bar = this.boxBar = div('rn-box-bar', this.box);
    this.boxTitle = div('rn-box-title', bar);
    this.boxPath = div('rn-box-path', bar);
    const btn = (label, tip, fn) => { const b = bar.appendChild(document.createElement('button')); b.className = 'rn-btn'; b.textContent = label; b.title = tip; b.onclick = fn; return b; };
    this.pinStarBtn = btn('☆ PIN', 'Pin or unpin this note as a favourite star', () => this.shown && this.shown !== GRAVE && this.togglePinNote(this.shown));
    this.editBtn = btn('✎ EDIT', 'Click to write in this note here', () => this.setEditing(!this.editing));
    this.openBtn = btn('OPEN ↗', 'Open in a tab', () => this.shown && this.shown !== GRAVE && this.openNote(this.shown));
    btn('✕', 'Close (Esc)', () => this.closeNote());
    this.boxBody = div('rn-box-body markdown-rendered', this.box);
    for (const [cls, dx, dy] of [['x', 1, 0], ['y', 0, 1], ['xy', 1, 1], ['l', -1, 0]]) { const g = div(`rn-grip rn-grip-${cls}`, this.box); g.title = 'Drag to resize'; this.grip(g, dx, dy); }
    this.boxBody.addEventListener('click', (e) => this.boxClick(e));
    this.boxLoad = div('rn-boxload'); this.boxLoadName = div('rn-boxload-name', this.boxLoad);
    this.stage = div('rn-stage markdown-rendered');

    const foot = this.baseEl = div('rn-base');
    div('rn-motto', foot).textContent = 'Every note a node. Every link a line.';
    this.hintEl = div('rn-hint', foot);
    this.hint();
    this.cue = div('rn-cue'); this.cue.textContent = 'VIEWING SPOT · O OR ESC TO COME BACK';
    this.lookOut = div('rn-lookout'); this.lookOut.textContent = '✕ LEAVE VIEW'; this.lookOut.title = 'Back to the map (O or Esc)';
    this.lookOut.onclick = () => this.setLook(false);
    this.shotEl = div('rn-shot');
    this.legendEl = div('rn-legend');
    this.duesEl = div('rn-legend rn-dues');
    this.tip = div('rn-tip');
    this.toastEl = div('rn-toast');
  }
  paintAgeKey() {
    const L = this.legendEl, N = this.ageCount; if (!L || !N) return;
    L.textContent = '';
    L.appendChild(document.createElement('div')).className = 'rn-lg-head';
    L.firstChild.textContent = 'COLOUR · LAST EDITED';
    const ink = this.theme().ink;
    AGE_STEPS.forEach(([label, color], i) => {
      const d = L.appendChild(document.createElement('div'));
      d.className = 'rn-lg-row';
      d.appendChild(document.createElement('i')).style.setProperty('--sw', ink ? inkOf(color) : color);
      d.appendChild(document.createElement('span')).textContent = label;
      d.appendChild(document.createElement('b')).textContent = String(N[i]);
    });
  }
  showAgeKey() {
    const L = this.legendEl; if (!L || !this.ageCount) return;
    this.paintAgeKey(); L.classList.add('show');
    clearTimeout(this.legendT); this.legendT = setTimeout(() => L.classList.remove('show'), AGE_KEY_MS);
  }
  hideAgeKey() { clearTimeout(this.legendT); if (this.legendEl) this.legendEl.classList.remove('show'); }
  paintDues() {
    const E = this.duesEl, L = this.dueList || []; if (!E) return;
    const d0 = new Date(); d0.setHours(0, 0, 0, 0);
    const t0 = d0.getTime(), rows = L.slice(0, DUE_ROWS).map(([p, due]) => [p, Math.round((due - t0) / 864e5)]);
    const key = `${this.theme().ink ? 1 : 0}\u0002${L.length}\u0002${rows.map((r) => r.join('\u0001')).join('\u0002')}`;
    if (key === this.duesKey) return;
    this.duesKey = key; E.textContent = '';
    if (!rows.length) return;
    const ink = this.theme().ink, mk = (cls, at, text) => { const d = at.appendChild(document.createElement(cls[0])); if (cls[1]) d.className = cls[1]; if (text) d.textContent = text; return d; };
    mk(['div', 'rn-lg-head'], E, 'DUE DATE NOTES');
    for (const [p, days] of rows) {
      const si = dueStep(days), d = mk(['div', `rn-lg-row${si === 0 ? ' rn-due-late' : ''}`], E);
      d.style.setProperty('--sw', ink ? inkOf(DUE_STEPS[si][1]) : DUE_STEPS[si][1]);
      d.title = `${p} · ${DUE_STEPS[si][0].toLowerCase()}`;
      mk(['i'], d); mk(['span'], d, baseName(p)); mk(['b'], d, dueWhen(days));
      d.onclick = () => this.showNote(p);
    }
    if (L.length > rows.length) mk(['div', 'rn-due-more'], E, `+${L.length - rows.length} more`);
  }
  duesShow(on) { if (on !== this.duesOn) { this.duesOn = on; this.duesEl.classList.toggle('show', on); } }
  hint() {
    const extra = [...this.plugin.hub.keys.entries()].map(([k, o]) => [k.toUpperCase(), o.label]);
    const keys = [['DRAG', 'ORBIT'], ['WHEEL', 'ZOOM'], ['CLICK', 'READ'], ...extra, ['/', 'QUERY'], ['G', 'GROUPING'], ['O', 'VIEW'], ['A', 'TOUR'], ['T', 'TIME-LAPSE'], ['ESC', 'BACK']];
    this.hintEl.textContent = '';
    const on = settingOf(this.plugin.settings, 'hints');
    this.hintEl.classList.toggle('rn-hint-off', !on);
    const flip = (label, tip) => {
      const b = this.hintEl.appendChild(document.createElement('span'));
      b.className = 'rn-hint-tog'; b.textContent = label; b.title = tip; b.setAttribute('role', 'button');
      b.addEventListener('click', (e) => { e.stopPropagation(); this.plugin.setSetting('hints', !on); });
    };
    if (this.baseEl) this.baseEl.classList.toggle('rn-base-off', !on);
    if (this.uiEl) this.uiEl.classList.toggle('rn-chrome-off', !on);
    if (!on) return;
    for (const [k, what] of keys) {
      const one = this.hintEl.appendChild(document.createElement('span')), key = one.appendChild(document.createElement('span')), lbl = one.appendChild(document.createElement('span'));
      key.className = 'rn-k'; key.textContent = k; lbl.textContent = ` · ${what}`;
    }
    flip('HIDE', 'Hide the key hints, the clock, ? and the version (Settings > Key hints brings them back)');
  }
  columns() {
    const st = this.plugin.settings, cards = this.plugin.hub.allCards(), byKey = new Map(cards.map((c) => [c.key, c]));
    const list = Array.isArray(st.widgets) ? st.widgets : WIDGET_DEFAULT, hid = st.hiddenCards || {};
    const hidden = (k) => Object.prototype.hasOwnProperty.call(hid, k), listed = new Set(list.map((w) => w && w.id)), out = [];
    for (const c of cards) if (!listed.has(c.key) && !hidden(c.key)) out.push({ id: c.key, type: 'card', card: c });
    for (const w of list) {
      if (!w || typeof w.id !== 'string') continue;
      if (w.type === 'card') { const c = byKey.get(w.id); if (c && !hidden(w.id)) out.push({ id: w.id, type: 'card', card: c }); }
      else if (WIDGETS[w.type]) out.push(w);
    }
    return out;
  }
  mountCards() {
    const want = this.columns(), ids = new Set(want.map((w) => w.id)), memo = {};
    for (const [k, el] of this.cardEls) if (!ids.has(k)) { if (el._wcomp) this.removeChild(el._wcomp); el.remove(); this.cardEls.delete(k); }
    this.colOf = new Map(want.map((w) => [w.id, w]));
    const els = want.map((w) => {
      let el = this.cardEls.get(w.id);
      if (!el) { el = document.createElement('div'); el.className = 'rn-card'; el.classList.add('rn-hidden'); el.dataset.wid = w.id; this.cardEls.set(w.id, el); this.wireCard(el); }
      return el;
    });
    let ref = this.cfoot;
    for (let i = els.length - 1; i >= 0; i--) { if (els[i].parentNode !== this.cards || els[i].nextElementSibling !== ref) this.cards.insertBefore(els[i], ref); ref = els[i]; }
    for (const w of want) if (w.type === 'card') this.renderCard(w.card); else this.drawWidget(w, memo);
    this.hasCards = want.length > 0;
    this.contentEl.toggleClass('no-panel', !this.hasCards);
    this.syncTuck();
    this.gripH();
  }
  cardsW(w) {
    const top = Math.max(180, Math.min(480, this.W ? this.W * 0.4 : 480));
    this.panelW = Math.round(Math.max(180, Math.min(top, Number(w) || DEFAULTS.panelWidth)));
    this.contentEl.style.setProperty('--rn-cards-w', `${this.panelW}px`);
  }
  gripH() { if (this.cgrip && this.cards) this.cgrip.style.height = `${this.cards.offsetHeight}px`; }
  editTuck() { return !!(this.editing && this.shown && this.shown !== GRAVE && this.box && this.box.classList.contains('open')); }
  syncTuck() {
    const on = !!(this.hasCards && (this.editTuck() ? !this.editCards : this.tuckHand));
    if (on !== this.tuckIs) {
      this.tuckIs = on; this.contentEl.toggleClass('rn-tucked', on);
      this.tuckBtn.textContent = on ? '›' : '‹'; this.tuckBtn.title = on ? 'Bring the cards back' : 'Tuck the cards away';
    }
    this.fitBox();
  }
  renderCard(c) {
    const el = this.cardEls.get(c.key);
    if (el) try { c.render(el, this); } catch (e) { this.fail(`the ${c.key} card`, e); }
  }
  wSoon(...paths) {
    if (this.tasks) for (const p of paths) if (p) this.tasks.dirty.add(p);
    if (this.dues) for (const p of paths) if (p) this.dues.dirty.add(p);
    if (!this.wT) this.wT = setTimeout(() => { this.wT = 0; this.drawWidgets(); }, WIDGET_MS);
  }
  drawWidgets() {
    this.workDue = true;
    if (!this.colOf) return;
    const memo = {};
    for (const w of this.colOf.values()) if (w.type !== 'card') this.drawWidget(w, memo);
  }
  drawWidget(w, memo = {}) {
    const el = this.cardEls.get(w.id), fn = this[`w_${w.type}`];
    if (!el || !fn) return;
    try { fn.call(this, el, w, memo); } catch (e) {
      this.note(`ERROR in the ${w.type} widget: ${e && e.stack ? e.stack.split('\n').slice(0, 3).join(' | ') : e}`);
      console.error(`Rho Network: the ${w.type} widget`, e);
      this.card(el, WIDGETS[w.type].name, '', '', [{ k: "couldn't draw this", v: '' }]);
    }
  }
  wFiles(memo) { return memo.files || (memo.files = this.mdFiles()); }
  mdFiles() {
    const all = this.app.vault.getMarkdownFiles(), ex = excludeList(this.plugin.settings);
    return ex.length ? all.filter((f) => !ex.some((e) => f.path.startsWith(e))) : all;
  }
  wRow(path, v, title) { return { k: baseName(path), v, title: (title || path) + ' · double-click to open it', path, click: () => this.goToNote(path) }; }
  w_recent(el, w, memo) {
    const files = this.wFiles(memo), now = Date.now(), n = w.n >= 1 && w.n <= 20 ? Math.floor(w.n) : 5, day0 = new Date(now).setHours(0, 0, 0, 0);
    let today = 0;
    for (const f of files) if (f.stat.mtime >= day0) today++;
    const top = topBy(files, n, (f) => f.stat.mtime);
    this.card(el, 'Recent edits', today ? `${today} today` : '', 'num', top.length ? top.map((f) => this.wRow(f.path, agoShort(f.stat.mtime, now))) : [{ k: 'no notes yet', v: '' }]);
  }
  w_spark(el, w, memo) {
    const S = SPANS[w.span] || SPANS['14d'], end = new Date();
    if (S.ms < 864e5) end.setMinutes(60, 0, 0); else end.setHours(24, 0, 0, 0);
    const b = sparkBuckets(this.wFiles(memo), (f) => f.stat.mtime, S.n, S.ms, end.getTime()), total = b.reduce((a, x) => a + x, 0);
    if (!el._spark) { el._spark = document.createElement('canvas'); el._spark.className = 'rn-spark'; }
    this.card(el, 'Activity', total.toLocaleString('en-GB'), 'num', [], { body: el._spark, foot: S.foot });
    this.drawSpark(el._spark, b);
  }
  drawSpark(cv, b) {
    const W = 190, H = 46, r = Math.min(2, window.devicePixelRatio || 1), n = b.length;
    cv.width = Math.round(W * r); cv.height = Math.round(H * r); cv.style.width = `${W}px`; cv.style.height = `${H}px`;
    const g = cv.getContext('2d');
    if (!g || !n) return;
    g.setTransform(r, 0, 0, r, 0, 0); g.clearRect(0, 0, W, H);
    const max = Math.max(1, ...b), px = (i) => 3 + (i * (W - 6)) / Math.max(1, n - 1), py = (v) => H - 4 - (v / max) * (H - 12);
    const trace = () => { g.moveTo(px(0), py(b[0])); for (let i = 1; i < n; i++) { const xm = (px(i - 1) + px(i)) / 2; g.bezierCurveTo(xm, py(b[i - 1]), xm, py(b[i]), px(i), py(b[i])); } };
    const fill = g.createLinearGradient(0, 0, 0, H);
    fill.addColorStop(0, rgba(C.sand, 0.16)); fill.addColorStop(1, rgba(C.sand, 0));
    g.beginPath(); trace(); g.lineTo(px(n - 1), H); g.lineTo(px(0), H); g.closePath(); g.fillStyle = fill; g.fill();
    g.beginPath(); trace(); g.strokeStyle = rgba(C.sand, 0.75); g.lineWidth = 1.2; g.lineJoin = 'round'; g.stroke();
    g.beginPath(); g.arc(px(n - 1), py(b[n - 1]), 2, 0, TAU); g.fillStyle = C.sand; g.fill();
  }
  w_chart(el, w) {
    const f = w.path && this.app.vault.getAbstractFileByPath(w.path);
    if (!el._spark) { el._spark = document.createElement('canvas'); el._spark.className = 'rn-spark'; }
    const draw = (name, c) => {
      if (!c) { this.card(el, name, '', '', [{ k: 'no numbers found yet', v: '' }], { foot: 'a table column, key: 12 lines, or a chart' }); return; }
      const v = c.vals, last = v[v.length - 1], d = last - v[v.length - 2];
      const foot = `${c.label ? `${c.label} · ` : ''}last ${v.length} · ${d > 0 ? '+' : d < 0 ? '−' : '±'}${chartFmt(Math.abs(d))}`;
      this.card(el, name, chartFmt(last), 'num', [], { body: el._spark, foot, onHead: () => this.goToNote(f.path), headPath: f.path });
      this.noteCardDbl(el, f.path);
      const lo = Math.min(...v), hi = Math.max(...v), base = lo - (hi - lo) * 0.15;
      this.drawSpark(el._spark, v.map((x) => x - base));
    };
    if (!f || f.extension !== 'md') { el._csig = ''; this.card(el, w.path ? baseName(w.path) : 'Chart', '', '', [{ k: 'note not found', v: '' }], { foot: 'right-click to pick another' }); return; }
    const name = f.basename || baseName(f.path), sig = `${f.path}|${f.stat.mtime}`;
    if (el._csig === sig) { draw(name, el._chart); return; }
    el._csig = sig;
    if (el._chart === undefined) this.card(el, name, '', '', [{ k: 'reading…', v: '' }]);
    this.app.vault.cachedRead(f).then((text) => { if (el._csig !== sig) return; el._chart = chartNums(text); draw(name, el._chart); }).catch(() => {});
  }
  openTasks() {
    const MC = this.app.metadataCache;
    const count = (f) => { const c = f && f.extension === 'md' && MC.getFileCache(f), li = c && c.listItems; let n = 0; if (li) for (const x of li) if (x.task === ' ' || x.task === '/') n++; return n; };
    if (!this.tasks) {
      const by = new Map();
      for (const f of this.mdFiles()) { const n = count(f); if (n) by.set(f.path, n); }
      this.tasks = { by, dirty: new Set() };
    } else if (this.tasks.dirty.size) {
      for (const p of this.tasks.dirty) { const n = count(this.app.vault.getAbstractFileByPath(p)); if (n) this.tasks.by.set(p, n); else this.tasks.by.delete(p); }
      this.tasks.dirty.clear();
    }
    return this.tasks.by;
  }
  syncLoops() {
    const on = settingOf(this.plugin.settings, 'openLoops');
    if (!on && this.tge && this.tge.openLoops && this.tge.openLoops.u > 0) { this.loopHold = true; return; }
    this.loopHold = false;
    const by = on ? this.openTasks() : new Map(), G = this.loopsGone, now = Date.now(), cand = [];
    if (on) {
      let ch = false;
      for (const [p, k] of G) if (!(by.get(p) <= k)) { G.delete(p); ch = true; }
      if (ch) this.saveGone();
    }
    for (const [p, k] of by) {
      const n = this.byPath.get(p), f = n && n.file;
      if (f && f.stat && now - f.stat.mtime < 14 * 864e5 && !G.has(p)) cand.push({ p, k, t: f.stat.mtime });
    }
    cand.sort((a, b) => b.t - a.t);
    this.setLoops(by, cand.slice(0, 3));
  }
  setLoops(by, front) {
    this.loopBy = by; this.loopFront = front.map((o) => o.p);
    const fs = new Set(this.loopFront), G = this.loopsGone;
    for (const n of this.nodes) { n.loop = G.has(n.path) ? 0 : by.get(n.path) || 0; n.loopFront = fs.has(n.path); }
    const key = front.map((o) => `${o.p}\u0001${o.k}\u0001${agoShort(o.t)}`).join('\u0002');
    if (key === this.loopsKey) return;
    this.loopsKey = key;
    const L = this.loopsEl; L.textContent = '';
    const mk = (cls, at, text) => { const d = at.appendChild(document.createElement('div')); d.className = cls; if (text) d.textContent = text; return d; };
    if (front.length) mk('rn-loops-head', L, 'Open notes').title = 'Notes you left with unticked tasks (- [ ]), edited in the last 14 days.\nClick one to jump back in at its first open task; hold its ✕ to drop it.';
    for (const o of front) {
      const c = mk('rn-loop', L); c.title = `${o.p}\n${o.k} open · edited ${agoShort(o.t)} ago\nClick: open it at its first open task`;
      mk('rn-loop-name', c, baseName(o.p)); mk('rn-loop-n', c, String(o.k));
      const x = mk('rn-loop-x', c, '✕'); x.title = 'Hold to drop it from the list';
      c.onclick = () => this.openLoop(o.p);
      let held = null, t0 = 0;
      const stop = () => { if (held) { clearTimeout(held); held = null; } x.classList.remove('holding'); c.classList.remove('going'); };
      x.onpointerdown = (e) => {
        e.stopPropagation(); if (e.button) return;
        t0 = performance.now(); x.classList.add('holding'); c.classList.add('going');
        held = setTimeout(() => {
          held = null;
          this.loopsGone.set(o.p, o.k); this.saveGone();
          this.loopsKey = null; this.workDue = true;
          this.toast(`dropped · ${baseName(o.p)} · it comes back if it gets new tasks`);
        }, LOOP_HOLD_MS);
      };
      x.onpointerup = () => { if (held && performance.now() - t0 < 350) this.toast('hold ✕ a moment to drop it'); stop(); };
      x.onpointerleave = stop; x.onpointercancel = stop;
      x.onclick = (e) => e.stopPropagation();
    }
  }
  loopsShow(on) { if (on !== this.loopsOn) { this.loopsOn = on; this.loopsEl.classList.toggle('on', on); } }
  async openLoop(path) {
    if (!this.byPath.get(path)) return;
    await this.showNote(path);
    await new Promise((r) => setTimeout(r, 90));
    if (this.shown !== path || this.editing) return;
    const b = this.boxBody, li = b.querySelector('li.task-list-item:not(.is-checked)');
    if (!li) return;
    const y = Math.max(0, li.getBoundingClientRect().top - b.getBoundingClientRect().top + b.scrollTop - b.clientHeight * 0.3);
    if (b.scrollTo) b.scrollTo({ top: y, behavior: 'smooth' }); else b.scrollTop = y;
    li.classList.remove('rn-loopflash'); void li.offsetWidth; li.classList.add('rn-loopflash');
    setTimeout(() => li.classList.remove('rn-loopflash'), 2200);
  }
  async syncDues() {
    if (this.duesBusy) { this.duesAgain = true; return; }
    const D = this.dues || (this.dues = { by: new Map(), dirty: new Set(), all: true });
    if (!settingOf(this.plugin.settings, 'comets')) { this.setComets(new Map()); return; }
    this.duesBusy = true;
    try {
      const V = this.app.vault, MC = this.app.metadataCache, tasks = this.openTasks();
      const files = D.all ? this.mdFiles() : [...D.dirty].map((p) => V.getAbstractFileByPath(p)).filter((f) => f && f.extension === 'md');
      if (!D.all) for (const p of D.dirty) if (!V.getAbstractFileByPath(p)) D.by.delete(p);
      D.all = false; D.dirty.clear();
      for (const f of files) {
        const c = MC.getFileCache(f), fm = c && c.frontmatter;
        let text = null;
        if (tasks.get(f.path)) { try { text = await V.cachedRead(f); } catch { text = null; } }
        const due = dueOf(fm, text);
        if (due) D.by.set(f.path, due); else D.by.delete(f.path);
      }
    } finally { this.duesBusy = false; }
    if (this.duesAgain) { this.duesAgain = false; this.workDue = true; }
    this.setComets(D.by);
  }
  setComets(by) {
    this.dueList = [...by].filter(([p]) => this.byPath.has(p)).sort((a, b) => a[1] - b[1]); this.paintDues();
  }
  w_tasks(el) {
    const by = this.openTasks();
    let total = 0;
    for (const n of by.values()) total += n;
    const top = topBy(by.entries(), 5, (e) => e[1]);
    this.card(el, 'Open tasks', total.toLocaleString('en-GB'), 'num', top.length ? top.map(([p, n]) => this.wRow(p, String(n), `${p} · ${n} open`)) : [{ k: 'none open', v: '' }]);
  }
  inboxOf(w) {
    if (w.folder) return w.folder;
    const V = this.vix;
    if (!V) return null;
    if (V.inbox === undefined) {
      V.inbox = null;
      for (const p of V.all) { const i = p.indexOf('/'); if (i > 0 && /inbox/i.test(p.slice(0, i))) { V.inbox = p.slice(0, i); break; } }
    }
    return V.inbox;
  }
  w_inbox(el, w, memo) {
    const dir = this.inboxOf(w);
    if (!dir) { this.card(el, 'Inbox', '', '', [{ k: 'no inbox folder', v: '' }], { foot: 'right-click to pick one' }); return; }
    const pre = `${dir}/`, now = Date.now(), files = this.wFiles(memo).filter((f) => f.path.startsWith(pre)), old = topBy(files, 4, (f) => -f.stat.ctime);
    this.card(el, 'Inbox', files.length.toLocaleString('en-GB'), 'num', old.length ? old.map((f) => this.wRow(f.path, agoShort(f.stat.ctime, now))) : [{ k: 'empty', v: '' }], { foot: `${dir} · oldest first` });
  }
  w_today(el, w, memo) {
    const now = new Date(), y = now.getFullYear(), m = now.getMonth(), d = now.getDate(), key = `${y}-${m}-${d}`, V = this.vix;
    let hits = V && V.today && V.today.key === key ? V.today.hits : null;
    if (!hits) {
      hits = [];
      const re = new RegExp(`(?:^|\\D)(\\d{4})-${String(m + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}(?:\\D|$)`);
      for (const f of this.wFiles(memo)) {
        const c = new Date(f.stat.ctime);
        let yr = c.getMonth() === m && c.getDate() === d ? c.getFullYear() : 0;
        if (!(yr && yr < y)) { const r = re.exec(f.basename || baseName(f.path)); yr = r ? Number(r[1]) : 0; }
        if (yr > 1970 && yr < y) hits.push({ path: f.path, yr, t: f.stat.mtime });
      }
      hits.sort((a, b) => b.yr - a.yr || b.t - a.t);
      if (V) V.today = { key, hits };
    }
    this.card(el, 'On this day', `${d} ${MONTHS[m]}`, 'calm', hits.length ? hits.slice(0, 6).map((h) => this.wRow(h.path, String(h.yr))) : [{ k: 'nothing from past years', v: '' }],
      { foot: hits.length > 6 ? `${hits.length} notes in all` : '' });
  }
  w_opened(el) {
    const V = this.vix, top = topBy(Object.entries(this.views || {}).filter(([p]) => !V || V.fileOf.has(p)), 6, (e) => e[1]);
    this.card(el, 'Most opened', '', '', top.length ? top.map(([p, n]) => this.wRow(p, String(n), `${p} · opened ${n} times`)) : [{ k: 'counted from now on', v: '' }]);
  }
  w_stats(el, w, memo) {
    const V = this.vix, files = this.wFiles(memo), now = Date.now(), fmt = (n) => n.toLocaleString('en-GB'), MC = this.app.metadataCache;
    if (V && !V.wstat) {
      let tags;
      if (MC.getTags) tags = new Set(Object.keys(MC.getTags() || {}).map((t) => t.replace(/^#/, '').toLowerCase())).size;
      else { const s = new Set(); for (const p of V.all) for (const t of V.tagsOf(p)) s.add(t); tags = s.size; }
      V.wstat = { dirs: foldersOf(V.all).size, tags };
    }
    let wk = 0, mo = 0;
    for (const f of files) { if (now - f.stat.mtime < 7 * 864e5) wk++; if (now - f.stat.ctime < 30 * 864e5) mo++; }
    const S = (V && V.wstat) || { dirs: 0, tags: 0 };
    this.card(el, 'Vault', '', '', [
      { k: 'Notes', v: fmt(files.length) }, { k: 'Links', v: fmt(V ? V.links : 0), title: 'Notes linked, each pair once' },
      { k: 'Folders', v: fmt(S.dirs) }, { k: 'Tags', v: fmt(S.tags) },
      { k: 'Edited · 7 d', v: fmt(wk) }, { k: 'New · 30 d', v: fmt(mo) },
    ]);
  }
  w_loose(el) {
    const V = this.vix;
    if (!V) return;
    if (!V.orphans) { const o = []; for (let i = 0; i < V.all.length; i++) if (!V.gdeg[i]) o.push(i); V.orphans = o; }
    if (!this.looseMemo || this.looseMemo.res !== this.wRes) {
      const un = this.app.metadataCache.unresolvedLinks || {}, per = [];
      let broken = 0;
      for (const src in un) { let n = 0; for (const k in un[src]) n++; if (n) { broken += n; per.push([src, n]); } }
      this.looseMemo = { res: this.wRes, broken, top: topBy(per, 3, (e) => e[1]) };
    }
    const L = this.looseMemo, fmt = (n) => n.toLocaleString('en-GB');
    this.card(el, 'Loose ends', '', '', [
      { k: 'ORPHANS', v: fmt(V.orphans.length), title: 'Notes with no links in or out · click for the next one', click: V.orphans.length ? () => this.nextOrphan() : null },
      { k: 'Broken links', v: fmt(L.broken), title: "Links to notes that don't exist yet" },
      ...L.top.map(([p, n]) => this.wRow(p, String(n), `${p} · ${n} broken`)),
    ]);
  }
  nextOrphan() {
    const V = this.vix, o = V && V.orphans;
    if (!o || !o.length) return;
    this.orphanAt = this.orphanAt === undefined ? 0 : (this.orphanAt + 1) % o.length;
    this.goToNote(V.all[o[this.orphanAt % o.length]]);
  }
  w_note(el, w) {
    const f = w.path && this.app.vault.getAbstractFileByPath(w.path);
    if (!f || f.extension !== 'md') {
      el._wsig = '';
      this.card(el, w.path ? baseName(w.path) : 'Note', '', '', [{ k: 'note not found', v: '' }], { foot: 'right-click to pick another' });
      return;
    }
    if (!el._wbody) {
      el._wbody = document.createElement('div'); el._wbody.className = 'rn-wnote markdown-rendered';
      el._wbody.addEventListener('click', (e) => this.boxClick(e, el._wpath));
    }
    el._wpath = f.path;
    this.card(el, f.basename || baseName(f.path), agoShort(f.stat.mtime), 'calm', [], { body: el._wbody, onHead: () => this.goToNote(f.path), headPath: f.path });
    this.noteCardDbl(el, f.path);
    const sig = `${f.path}|${f.stat.mtime}`;
    if (el._wsig !== sig) { el._wsig = sig; this.wRenderNote(el, f).catch(() => {}); }
  }
  async wRenderNote(el, f) {
    const tok = (el._wtok = (el._wtok || 0) + 1), body = el._wbody, name = f.basename || baseName(f.path);
    let text = '';
    try { text = await this.app.vault.cachedRead(f); } catch {   }
    if (tok !== el._wtok) return;
    text = String(text || '').replace(/^﻿/, '').replace(/\r/g, '');
    if (text.startsWith('---')) { const e = text.indexOf('\n---', 3); if (e > 0) text = text.slice(text.indexOf('\n', e + 1) + 1 || text.length); }
    text = text.replace(/^\s*#\s+(.+)\n/, (all, h) => (h.trim().toLowerCase() === name.toLowerCase() ? '' : all)).replace(/^(?:[ \t]*\n)+/, '');
    if (text.length > 1200) { const cut = text.lastIndexOf('\n', 1200); text = text.slice(0, cut > 400 ? cut : 1200); }
    if (el._wcomp) this.removeChild(el._wcomp);
    const comp = (el._wcomp = new Component());
    this.addChild(comp);
    body.textContent = '';
    try {
      if (MarkdownRenderer.render) await MarkdownRenderer.render(this.app, text, body, f.path, comp);
      else await MarkdownRenderer.renderMarkdown(text, body, f.path, comp);
    } catch { body.textContent = text; }
    if (tok === el._wtok) body.classList.toggle('long', body.scrollHeight > 170);
  }
  w_folder(el, w, memo) {
    const src = String(w.src || ''), V = this.vix, now = Date.now();
    if (!src) { this.card(el, 'Folder', '', '', [{ k: 'nothing picked', v: '' }], { foot: 'right-click to pick one' }); return; }
    let name, match;
    if (src[0] === '#') { const t = src.slice(1).toLowerCase(); name = src; match = (p) => !!V && V.tagsOf(p).some((x) => x === t || x.startsWith(`${t}/`)); }
    else { const dir = src.replace(/\/+$/, ''), pre = `${dir}/`; name = dir.slice(dir.lastIndexOf('/') + 1); match = (p) => p.startsWith(pre); }
    const files = this.wFiles(memo).filter((f) => match(f.path)), top = topBy(files, 6, (f) => f.stat.mtime);
    this.card(el, name, files.length.toLocaleString('en-GB'), 'num', top.length ? top.map((f) => this.wRow(f.path, agoShort(f.stat.mtime, now))) : [{ k: 'no notes', v: '' }],
      { foot: src[0] === '#' ? 'newest first' : `${src.replace(/\/+$/, '')} · newest first` });
  }

  wEdit(fn) {
    const st = this.plugin.settings;
    if (!Array.isArray(st.widgets)) st.widgets = WIDGET_DEFAULT.map((w) => Object.assign({}, w));
    fn(st.widgets, st);
    this.plugin.saveSettings();
    for (const v of this.plugin.views) v.mountCards();
  }
  addWidget(type) {
    if (!WIDGETS[type]) return;
    const put = (conf) => {
      let id = `w:${type}`;
      this.wEdit((list) => { if (list.some((w) => w.id === id)) id = `w:${type}:${Date.now().toString(36)}`; list.push(Object.assign({ id, type }, conf)); });
      const el = this.cardEls.get(id);
      if (el && el.scrollIntoView) el.scrollIntoView({ block: 'nearest' });
    };
    if (type === 'note' || type === 'chart') this.pickFor('note', (p) => put({ path: p }));
    else if (type === 'folder') this.pickFor('source', (s) => put({ src: s }));
    else put(type === 'recent' ? { n: 5 } : type === 'spark' ? { span: '14d' } : {});
  }
  setWidget(id, patch) {
    this.wEdit((list) => { const w = list.find((x) => x.id === id); if (w) for (const k in patch) { if (patch[k] === undefined) delete w[k]; else w[k] = patch[k]; } });
  }
  removeWidget(id) {
    const w = this.colOf && this.colOf.get(id);
    if (!w) return;
    const el = this.cardEls.get(id);
    this.wEdit((list, st) => {
      if (w.type === 'card') st.hiddenCards = Object.assign({}, st.hiddenCards, { [id]: (el && el.dataset.label) || id.slice(id.indexOf(':') + 1) });
      const i = list.findIndex((x) => x.id === id);
      if (i >= 0) list.splice(i, 1);
    });
  }
  showCard(key) { this.wEdit((list, st) => { if (st.hiddenCards) delete st.hiddenCards[key]; }); }
  moveWidget(id, d) {
    const ids = this.columns().map((w) => w.id), i = ids.indexOf(id), j = i + d;
    if (i < 0 || j < 0 || j >= ids.length) return;
    [ids[i], ids[j]] = [ids[j], ids[i]];
    this.saveOrder(ids);
  }
  saveOrder(ids) {
    this.wEdit((list) => {
      const byId = new Map(list.map((w) => [w.id, w])), next = [];
      for (const id of ids) {
        const c = this.colOf && this.colOf.get(id), w = byId.get(id) || (c && c.type === 'card' ? { id, type: 'card' } : null);
        if (w) { next.push(w); byId.delete(id); }
      }
      next.push(...byId.values());
      list.length = 0; list.push(...next);
    });
  }
  pickFor(kind, done) {
    if (!FuzzySuggestModal) return null;
    const V = this.vix, all = V ? V.all : this.mdFiles().map((f) => f.path);
    if (kind === 'note') return openPicker(this.app, all, (p) => p.replace(/\.md$/, ''), 'Pick a note to show', done);
    const items = [...foldersOf(all)].sort();
    if (kind === 'source') {
      const MC = this.app.metadataCache, tags = new Set();
      if (MC.getTags) for (const t of Object.keys(MC.getTags() || {})) tags.add(`#${t.replace(/^#/, '').toLowerCase()}`);
      else if (V) for (const p of all) for (const t of V.tagsOf(p)) tags.add(`#${t}`);
      items.push(...[...tags].sort());
    }
    return openPicker(this.app, items, (x) => x, kind === 'source' ? 'Pick a folder or a #tag' : 'Pick the inbox folder', done);
  }
  addMenu(e) {
    if (!Menu) return null;
    const menu = new Menu(), have = new Set(this.columns().map((w) => w.type)), hid = this.plugin.settings.hiddenCards || {};
    const item = (m, type, title) => m.addItem((it) => {
      const k = WIDGETS[type];
      it.setTitle(title || k.name).setIcon(k.icon);
      if (!k.many && have.has(type)) { if (it.setChecked) it.setChecked(true); if (it.setDisabled) it.setDisabled(true); } else it.onClick(() => this.addWidget(type));
    });
    menu.addItem((it) => { it.setTitle('Keep here what you track and what is still to do').setIcon('lightbulb'); if (it.setDisabled) it.setDisabled(true); });
    menu.addSeparator();
    item(menu, 'chart');
    menu.addItem((it) => it.setTitle('New chart note…').setIcon('file-plus').onClick(() => this.newChartNote()));
    item(menu, 'tasks');
    item(menu, 'note', 'A note (to-do, clients, reminders, a goal)…');
    menu.addSeparator();
    menu.addItem((it) => it.setTitle('More boards…').setIcon('layout-list').onClick(() => this.moreMenu(e)));
    const loaded = new Set(this.plugin.hub.allCards().map((c) => c.key)), off = Object.entries(hid).filter(([key]) => loaded.has(key));
    if (off.length) { menu.addSeparator(); for (const [key, label] of off) menu.addItem((it) => it.setTitle(`Show ${label}`).setIcon('eye').onClick(() => this.showCard(key))); }
    menu.showAtMouseEvent(e);
    this.moreItem = item;
    return menu;
  }
  moreMenu(e) {
    if (!Menu || !this.moreItem) return null;
    const menu = new Menu();
    for (const type of ['recent', 'spark', 'inbox', 'today', 'opened', 'stats', 'loose', 'folder']) if (WIDGETS[type]) this.moreItem(menu, type);
    menu.showAtMouseEvent(e);
    return menu;
  }
  async newChartNote() {
    const V = this.app.vault, has = (p) => V.getAbstractFileByPath && V.getAbstractFileByPath(p);
    let path = 'Progress chart.md';
    for (let i = 2; has(path) && i < 99; i++) path = `Progress chart ${i}.md`;
    const d = new Date(), day = (k) => { const x = new Date(d.getTime() - k * 864e5); return `${x.getFullYear()}-${String(x.getMonth() + 1).padStart(2, '0')}-${String(x.getDate()).padStart(2, '0')}`; };
    const text = `# Progress chart\n\nAdd a row each day. The board draws the rightmost column of numbers ($, k, % all work).\n\n| Day | Value |\n|---|---|\n| ${day(2)} | 100 |\n| ${day(1)} | 120 |\n| ${day(0)} | 135 |\n`;
    try { await V.create(path, text); } catch (err) { console.warn('Rho Network: could not make the chart note', err); return; }
    this.wEdit((list) => { let id = 'w:chart'; if (list.some((w) => w.id === id)) id = `w:chart:${Date.now().toString(36)}`; list.push({ id, type: 'chart', path }); });
  }
  widgetMenu(id, e) {
    const w = this.colOf && this.colOf.get(id);
    if (!w || !Menu) return null;
    const menu = new Menu(), ids = this.columns().map((x) => x.id), at = ids.indexOf(id), set = (patch) => () => this.setWidget(id, patch);
    const item = (title, icon, fn, { on = false, off = false } = {}) => menu.addItem((it) => {
      it.setTitle(title).setIcon(icon);
      if (on && it.setChecked) it.setChecked(true);
      if (off) { if (it.setDisabled) it.setDisabled(true); } else it.onClick(fn);
    });
    let own = true;
    if (w.type === 'recent') for (const n of [5, 8, 12]) item(`Show ${n}`, 'list', set({ n }), { on: (w.n || 5) === n });
    else if (w.type === 'spark') for (const [s, S] of Object.entries(SPANS)) item(`Last ${S.label}`, 'activity', set({ span: s }), { on: (w.span || '14d') === s });
    else if (w.type === 'inbox') {
      item(w.folder ? 'Pick another folder…' : 'Pick the inbox folder…', 'folder', () => this.pickFor('dir', (f) => this.setWidget(id, { folder: f })));
      if (w.folder) item('Find it by its name again', 'search', set({ folder: undefined }));
    } else if (w.type === 'note' || w.type === 'chart') {
      if (w.path) item('Open the note', 'file-text', () => this.goToNote(w.path));
      item(w.type === 'chart' ? 'Chart another note…' : 'Show another note…', 'file', () => this.pickFor('note', (p) => this.setWidget(id, { path: p })));
    } else if (w.type === 'folder') item('Show another folder or tag…', 'folder', () => this.pickFor('source', (s) => this.setWidget(id, { src: s })));
    else own = false;
    if (own) menu.addSeparator();
    item('Move up', 'arrow-up', () => this.moveWidget(id, -1), { off: at <= 0 });
    item('Move down', 'arrow-down', () => this.moveWidget(id, 1), { off: at >= ids.length - 1 });
    item(w.type === 'card' ? 'Hide' : 'Remove', 'x', () => this.removeWidget(id));
    menu.showAtMouseEvent(e);
    return menu;
  }
  wireCard(el) {
    el.addEventListener('contextmenu', (e) => { e.preventDefault(); e.stopPropagation(); this.widgetMenu(el.dataset.wid, e); });
    el.addEventListener('pointerdown', (e) => {
      if (e.button !== 0 || (e.target && e.target.closest && e.target.closest('input, textarea, select'))) return;
      this.drag = { el, y0: e.clientY, pid: e.pointerId, on: false };
    });
    el.addEventListener('pointermove', (e) => this.dragMove(e));
    el.addEventListener('pointerup', () => this.dragDone());
    el.addEventListener('pointercancel', () => this.dragDone());
    el.addEventListener('click', (e) => { if (performance.now() - (this.dropAt || -1e9) < 250) { e.preventDefault(); e.stopPropagation(); } }, true);
  }
  colEls(shown = true) { return [...this.cards.children].filter((k) => k !== this.cfoot && (!shown || !k.classList.contains('rn-hidden'))); }
  dragMove(e) {
    const d = this.drag;
    if (!d) return;
    if (!(e.buttons & 1)) { this.drag = null; return; }
    const dy = e.clientY - d.y0;
    if (!d.on) {
      if (Math.abs(dy) < 5) return;
      const kids = this.colEls();
      d.on = true; d.top0 = d.el.offsetTop; d.h = d.el.offsetHeight;
      d.base = kids.length ? kids[0].offsetTop : 0;
      d.gap = kids.length > 1 ? Math.max(0, kids[1].offsetTop - kids[0].offsetTop - kids[0].offsetHeight) : 10;
      d.max = d.base + kids.reduce((s, k) => s + k.offsetHeight, 0) + d.gap * (kids.length - 1) - d.h;
      d.others = kids.filter((k) => k !== d.el);
      d.slots = [d.base];
      for (const k of d.others) d.slots.push(d.slots[d.slots.length - 1] + k.offsetHeight + d.gap);
      d.at = kids.indexOf(d.el);
      d.el.classList.add('lifted'); this.cards.classList.add('sorting');
      try { d.el.setPointerCapture(d.pid); } catch {   }
    }
    const top = Math.max(d.base, Math.min(d.max, d.top0 + dy)), others = d.others, S = d.slots;
    let at = 0, best = Infinity;
    for (let i = 0; i < S.length; i++) { const gap = Math.abs(top - S[i]); if (gap < best) { best = gap; at = i; } }
    if (at !== d.at) { d.at = at; this.flip(() => this.cards.insertBefore(d.el, others[at] || this.cfoot), d.el); }
    d.el.style.transform = `translateY(${top - S[at]}px)`;
  }
  dragDone() {
    const d = this.drag;
    this.drag = null;
    if (!d || !d.on) return;
    d.el.classList.remove('lifted'); this.cards.classList.remove('sorting');
    d.el.style.removeProperty('transform');
    this.dropAt = performance.now();
    this.saveOrder(this.colEls(false).map((k) => k.dataset.wid));
  }
  flip(change, skip) {
    const kids = this.colEls().filter((k) => k !== skip), was = kids.map((k) => k.getBoundingClientRect().top);
    change();
    for (const k of kids) { k.classList.add('rn-snap'); k.style.removeProperty('transform'); }
    const dys = kids.map((k, i) => was[i] - k.getBoundingClientRect().top);
    kids.forEach((k, i) => { if (dys[i]) k.style.transform = `translateY(${dys[i]}px)`; });
    if (kids.length) void kids[0].offsetHeight;
    for (const k of kids) { k.classList.remove('rn-snap'); k.style.removeProperty('transform'); }
  }

  get scope() { return this.scopes[this.scopes.length - 1]; }
  scopeName(s) { return s.kind === 'root' ? this.app.vault.getName() : s.name; }
  build() {
    this.morph = null; this.morphE = 1;
    const files = this.mdFiles(), MC = this.app.metadataCache, links = MC.resolvedLinks || {};
    const N = files.length, all = new Array(N), fileOf = new Map(), idx = new Map();
    for (let i = 0; i < N; i++) { const p = files[i].path; all[i] = p; fileOf.set(p, files[i]); idx.set(p, i); }
    const nbr = new Array(N), gdeg = new Int32Array(N), inb = new Int32Array(N), seen = new Set();
    for (let i = 0; i < N; i++) nbr[i] = [];
    for (const src in links) {
      const a = idx.get(src); if (a === undefined) continue;
      for (const dst in links[src]) {
        const b = idx.get(dst); if (b === undefined || a === b) continue;
        inb[b]++;
        const key = a < b ? a * N + b : b * N + a;
        if (seen.has(key)) continue;
        seen.add(key); nbr[a].push(b); nbr[b].push(a); gdeg[a]++; gdeg[b]++;
      }
    }
    this.vix = { all, gdeg, fileOf, lnames: null, links: seen.size };
    const tagCache = new Map();
    const tagsOf = (p) => {
      let t = tagCache.get(p);
      if (t === undefined) {
        t = [];
        const f = fileOf.get(p), c = f && MC.getFileCache && MC.getFileCache(f);
        const add = (x) => { if (typeof x !== 'string') return; x = x.trim().replace(/^#/, '').toLowerCase(); if (x && !t.includes(x)) t.push(x); };
        if (c) {
          if (Array.isArray(c.tags)) for (const x of c.tags) add(x && x.tag);
          const fm = c.frontmatter && (c.frontmatter.tags !== undefined ? c.frontmatter.tags : c.frontmatter.tag);
          if (Array.isArray(fm)) fm.forEach(add); else if (typeof fm === 'string') fm.split(/[,\s]+/).forEach(add);
        }
        tagCache.set(p, t);
      }
      return t;
    };
    this.vix.tagsOf = tagsOf;
    let members = all;
    for (let s = 1; s < this.scopes.length; s++) {
      const next = members.filter((p) => inScope(this.scopes[s], p, tagsOf));
      if (next.length < 2) { this.scopes.length = s; break; }
      members = next;
    }
    const S = this.scope, root = this.scopes.length === 1;
    let hub = null;
    if (root) {
      const own = `${this.app.vault.getName()}.md`;
      if (fileOf.has(own)) hub = own;
      else { let bi = -1; for (let i = 0; i < N; i++) if (inb[i] > (bi < 0 ? 0 : inb[bi]) && !all[i].includes('/')) bi = i; hub = bi < 0 ? null : all[bi]; }
    } else {
      const mset = new Set(members), inbound = new Map();
      for (const p of members) { const tg = links[p]; if (tg) for (const d in tg) if (d !== p && mset.has(d)) inbound.set(d, (inbound.get(d) || 0) + 1); }
      hub = scopeHub(S, members, inbound);
    }
    this.hub = hub;
    const LO = this.plugin.hub.layout();
    let fresh = [], outer = [], belt2 = false;
    if (root) {
      const since = LO.freshSince ? new Date(`${LO.freshSince}T00:00:00`).getTime() : NaN, skip = new Set(LO.freshSkip);
      if (Number.isFinite(since)) fresh = files.filter((f) => f.stat && f.stat.ctime >= since && !skip.has(f.path)).sort((a, b) => a.stat.ctime - b.stat.ctime || byName(a.path, b.path)).map((f) => f.path);
      outer = LO.outer; belt2 = !!settingOf(this.plugin.settings, 'belt2');
    }
    const grp = groupNotes(members, { mode: (this.plugin.settings && this.plugin.settings.groupBy) || 'auto', prefix: S.prefix || '', tagp: S.tagp || '', hub, tagsOf, keep: outer,
      nbrs: (p) => nbr[idx.get(p)].map((j) => all[j]) });
    this.grouping = grp.mode;
    const msOn = root && !!settingOf(this.plugin.settings, 'multiStar');
    const msMin = Math.max(5, Math.min(60, Math.round(+settingOf(this.plugin.settings, 'multiStarMin') || 15)));
    const msScale = Math.max(0.5, Math.min(2.0, (+settingOf(this.plugin.settings, 'multiStarScale') || 100) / 100));
    const customPlanetList = root ? (settingOf(this.plugin.settings, 'planetFolders') || []).map((s) => String(s).trim().replace(/^\/+|\/+$/g, '')).filter(Boolean) : [];
    const customPlanetSet = new Set(customPlanetList);
    let coreMembers = members;
    const msFolderMap = new Map();
    const claimed = new Set();
    if (customPlanetList.length) {
      const sortedCustom = [...customPlanetSet].sort((a, b) => b.split('/').length - a.split('/').length || b.length - a.length);
      for (const fp of sortedCustom) {
        const pref = `${fp}/`, arr = [];
        for (const p of members) {
          if (p === hub || claimed.has(p)) continue;
          if (p.startsWith(pref)) { arr.push(p); claimed.add(p); }
        }
        if (arr.length) msFolderMap.set(fp, { notes: arr, kind: 'planet' });
      }
    }
    if (msOn) {
      const autoMap = new Map();
      for (const p of members) {
        if (p === hub || claimed.has(p)) continue;
        const sl = p.indexOf('/');
        if (sl <= 0) continue;
        const top = p.slice(0, sl);
        if (msFolderMap.has(top)) continue;
        let arr = autoMap.get(top);
        if (!arr) { arr = []; autoMap.set(top, arr); }
        arr.push(p);
      }
      for (const [k, arr] of autoMap) {
        if (arr.length >= msMin) {
          msFolderMap.set(k, { notes: arr, kind: 'star' });
          for (const p of arr) claimed.add(p);
        }
      }
    }
    if (claimed.size) coreMembers = members.filter((p) => p === hub || !claimed.has(p));
    const lm = this.lmemo || (this.lmemo = new Map()), lc = this.lcache || (this.lcache = new Map());
    const sp0 = pctOf(settingOf(this.plugin.settings, 'ringSpacing')) / 100, spc = RING_GAIN * sp0, lo ={ groupOf: grp.groupOf, outer, fresh, belt2, memo: lm, globe: 1 };
    const csp = (this.coreSp || (this.coreSp = spc)) / LAND_GAIN, CL = layout(coreMembers, hub, { ...lo, spacing: csp, fitOnly: true, oldLanes: true, globe: 1 });
    const globeR = GLOBE_R * Math.max(1, Math.min(2.6, (0.075 * CL.rmax) / GLOBE_R));
    const rTiltVal = settingOf(this.plugin.settings, 'ringTilt') / 100, rRandTilt = !!settingOf(this.plugin.settings, 'ringRandomTilt'), rTiltSeed = this.plugin.settings.ringTiltSeed || 1;
    let { nodes, rings, rmax, outerMax, outerIn, belt2: b2, grow, spr, capped } = layout(coreMembers, hub, { ...lo, cache: lc, spacing: spc, tilt: rTiltVal, randomTilt: rRandTilt, tiltSeed: rTiltSeed, globe: this.globeScale(), globeR });
    const fsp = this.fitSp || (this.fitSp = Math.min(sp0, 1.6)), F =fsp === spc ? null : layout(coreMembers, hub, { ...lo, spacing: fsp, fitOnly: true });
    this.starSystems = []; this.starShells = [];
    if (msFolderMap.size) {
      const msEntries = [...msFolderMap.entries()].sort((a, b) => b[1].notes.length - a[1].notes.length || (a[0] < b[0] ? -1 : 1));
      const systems = [];
      for (let si = 0; si < msEntries.length; si++) {
        const [fPath, entry] = msEntries[si], fNotes = entry.notes, kind = entry.kind || 'star';
        const fName = fPath.includes('/') ? fPath.slice(fPath.lastIndexOf('/') + 1) : fPath;
        const prefix = `${fPath}/`, count = fNotes.length;
        const sqrtK = Math.sqrt(count);
        const starR = Math.max(12, Math.min(46, (kind === 'planet' ? 10.5 + 2.8 * sqrtK : 8.5 + 3.0 * sqrtK) * msScale));
        const subMap = new Map();
        for (const p of fNotes) {
          const rel = p.slice(prefix.length), sl = rel.indexOf('/'), sub = sl > 0 ? rel.slice(0, sl) : '';
          let a = subMap.get(sub); if (!a) { a = []; subMap.set(sub, a); } a.push(p);
        }
        let subEntries = [...subMap.entries()].sort((a, b) => {
          if (a[0] === '') return -1; if (b[0] === '') return 1;
          return b[1].length - a[1].length || (a[0] < b[0] ? -1 : 1);
        });
        let virtualOrbits = false;
        // For a custom planet folder with mostly flat notes, split into 2-3 concentric solar-system orbits
        if (kind === 'planet' && subEntries.length === 1 && subEntries[0][0] === '' && fNotes.length > 7) {
          virtualOrbits = true;
          const ringsN = fNotes.length > 20 ? 3 : 2, chunks = Array.from({ length: ringsN }, () => []);
          fNotes.forEach((p, idx) => chunks[idx % ringsN].push(p));
          subEntries = chunks.map((arr, idx) => [`orbit ${idx + 1}`, arr]);
        }
        const sys = {
          name: fName, path: fPath, prefix, count, kind, starR, sysR: starR * 2, subCount: subEntries.length,
          orbitR: 0, a0: 0, w: 0, incl: 0, asc: 0, ci: 1, si: 0, ca: 1, sa: 0,
          cx: 0, cy: 0, cz: 0, px: -1e4, py: -1e4, ps: 0, pn: 0, sr: 10, color: CLASSIC[si % CLASSIC.length],
        };
        let curR = starR * 1.95 + 14 * msScale;
        const subGap = (14 + 2.2 * sqrtK) * msScale;
        for (let sj = 0; sj < subEntries.length; sj++) {
          const [subName, subNotes] = subEntries[sj];
          const spread = Math.min(subGap * 0.35, (2.5 + Math.sqrt(subNotes.length) * 0.75) * msScale);
          const rad = curR + spread;
          curR = rad + spread + subGap * 0.68;
          const baseIncl = rRandTilt ? (hash(`ms:${rTiltSeed}:${fName}:${subName}:i`) - 0.5) * 1.1 * Math.min(2, rTiltVal) : ((sj % 2 === 0 ? 1 : -1) * (0.08 + 0.05 * (sj % 3))) * Math.min(2.2, rTiltVal);
          const baseAsc = rRandTilt ? hash(`ms:${rTiltSeed}:${fName}:${subName}:a`) * TAU : (si * 1.7 + sj * 1.15) % TAU;
          const ci = Math.cos(baseIncl), si_ = Math.sin(baseIncl), ca = Math.cos(baseAsc), sa = Math.sin(baseAsc);
          const w = 0.00022 / Math.pow(Math.max(0.35, rad / 55), 1.15);
          const ringIdx = rings.length;
          rings.push({
            name: subName ? `${fName}/${subName}` : fName,
            subName: subName || fName,
            radius: rad, spread, count: subNotes.length,
            incl: baseIncl, asc: baseAsc, ci, si: si_, ca, sa, w, ph: 0,
            sys, sub: true,
            child: { kind: 'folder', name: virtualOrbits ? fName : (subName || fName), prefix: (!virtualOrbits && subName) ? `${prefix}${subName}/` : prefix, tagp: '' },
          });
          const nCount = subNotes.length;
          for (let ni = 0; ni < nCount; ni++) {
            const p = subNotes[ni];
            const th = (ni / Math.max(1, nCount)) * TAU + hash(p + '~ms') * (TAU / Math.max(4, nCount * 1.8));
            const dr = (hash(p + '~mr') - 0.5) * 2 * spread;
            const dy = (hash(p + '~my') - 0.5) * Math.min(spread * 0.85, 8 * msScale);
            const rr = Math.max(starR * 1.35, rad + dr);
            nodes.push({ path: p, ring: ringIdx, th, l: { x: Math.cos(th) * rr, y: dy, z: Math.sin(th) * rr }, x: 0, y: 0, z: 0 });
          }
        }
        sys.sysR = curR;
        systems.push(sys);
      }
      const sysPad = 46 * msScale;
      let shellEdge = Math.max(rmax || 150, outerMax || 0, 150) * 1.22 + sysPad;
      const perShell = 7;
      for (let sh = 0, off = 0; off < systems.length; sh++, off += perShell) {
        const chunk = systems.slice(off, off + perShell);
        const maxSysR = Math.max(...chunk.map((s) => s.sysR));
        let chordSum = 0;
        for (let j = 0; j < chunk.length; j++) {
          const a = chunk[j], b = chunk[(j + 1) % chunk.length];
          chordSum += a.sysR + b.sysR + sysPad;
        }
        let shellR = Math.max(shellEdge + maxSysR, chunk.length === 1 ? 0 : (chordSum / TAU) * 1.12);
        if (chunk.length >= 2) {
          for (let it = 0; it < 6; it++) {
            let angSum = 0;
            for (let j = 0; j < chunk.length; j++) {
              const a = chunk[j], b = chunk[(j + 1) % chunk.length];
              angSum += 2 * Math.asin(Math.min(0.98, (a.sysR + b.sysR + sysPad) / (2 * shellR)));
            }
            if (angSum <= TAU * 0.95) break;
            shellR *= angSum / (TAU * 0.92);
          }
        }
        const shellW = 0.000018 / Math.pow(Math.max(1, shellR / 400), 1.2);
        const shellIncl = (sh % 2 === 0 ? 1 : -1) * 0.055 * Math.min(2, rTiltVal);
        const shellAsc = sh * 1.35;
        const weights = chunk.map((a, j) => a.sysR + chunk[(j + 1) % chunk.length].sysR + sysPad);
        const wTotal = weights.reduce((acc, v) => acc + v, 0) || 1;
        let curAng = sh * 0.95 + 0.35;
        for (let j = 0; j < chunk.length; j++) {
          const sys = chunk[j];
          sys.orbitR = shellR; sys.a0 = curAng; sys.w = shellW;
          sys.incl = shellIncl + (hash(sys.name + '~si') - 0.5) * 0.05 * Math.min(2, rTiltVal);
          sys.asc = shellAsc;
          sys.ci = Math.cos(sys.incl); sys.si = Math.sin(sys.incl); sys.ca = Math.cos(sys.asc); sys.sa = Math.sin(sys.asc);
          const x0 = Math.cos(sys.a0) * shellR, z0 = Math.sin(sys.a0) * shellR, y1 = -z0 * sys.si, z1 = z0 * sys.ci;
          sys.cx = x0 * sys.ca + z1 * sys.sa; sys.cy = y1; sys.cz = -x0 * sys.sa + z1 * sys.ca;
          curAng += (weights[j] / wTotal) * TAU;
        }
        this.starShells.push({ r: shellR, incl: shellIncl, asc: shellAsc, ci: Math.cos(shellIncl), si: Math.sin(shellIncl), ca: Math.cos(shellAsc), sa: Math.sin(shellAsc) });
        shellEdge = shellR + maxSysR + sysPad;
      }
      this.starSystems = systems;
      const msReach = Math.max(...systems.map((s) => s.orbitR + s.sysR));
      rmax = Math.max(rmax || 150, msReach);
      outerMax = Math.max(outerMax || 0, msReach);
    }
    this.fit1 = F ? { rings: F.rings, rmax: F.rmax, outerIn: F.outerIn || F.outerMax } : null;
    this.outerMax = outerMax; this.outerIn = outerIn || outerMax; this.grow = (F ? F.grow : grow) || 1; this.spr = (F ? F.spr : spr) || 1; this.orbits = rings.filter((r, i) => i && !r.fresh).length;
    this.sparse = Math.max(1, Math.min(2, Math.pow(4000 / Math.max(1, nodes.length), 0.35)));
    if (!b2) this.belt2 = null;
    else if (!this.belt2) this.belt2 = makeBelt(rng(8), b2.c, 7000, 6000);
    else if (this.belt2.c !== b2.c) { const d = b2.c - this.belt2.c; for (const r of this.belt2.rocks) r.r += d; this.belt2.c = b2.c; }
    if (this.belt2) this.belt2.dc = 0;
    const exN = Math.max(0, Math.min(6, Math.round(+settingOf(this.plugin.settings, 'extraDisks') || 0)));
    const dGap = settingOf(this.plugin.settings, 'diskGap') / 100;
    const dSpc = settingOf(this.plugin.settings, 'diskSpacing') / 100;
    if (this.belt) this.belt.dc = Math.max(-1.15, (dGap - 1) * 0.62);
    const exKey = `${exN}|${dGap.toFixed(2)}|${dSpc.toFixed(2)}`;
    if (!this.extraBelts || this.extraBeltsKey !== exKey) {
      this.extraBelts = [];
      this.extraBeltsKey = exKey;
      for (let i = 0; i < exN; i++) {
        const cRad = Math.max(0.22, 0.62 * dGap) + i * 0.34 * dSpc;
        const eb = makeBelt(rng(17 + i * 5), cRad, 2000, 1400, 0.22);
        eb.dc = 0;
        this.extraBelts.push(eb);
      }
    }
    rings.forEach((r, i) => {
      r.ci = Math.cos(r.incl); r.si = Math.sin(r.incl); r.ca = Math.cos(r.asc); r.sa = Math.sin(r.asc);
      if (!r.child) r.child = grp.child.get(r.name) || null;
      if (i) {
        const L = (r.line = new Float32Array(363));
        for (let a = 0; a <= 120; a++) { const th = (a / 120) * TAU, x = Math.cos(th) * r.radius, z = Math.sin(th) * r.radius, z1 = z * r.ci; L[3 * a] = x * r.ca + z1 * r.sa; L[3 * a + 1] = -z * r.si; L[3 * a + 2] = -x * r.sa + z1 * r.ca; }
      }
    });
    const keys = [...new Set(grp.groupOf.values())].filter(Boolean).sort();
    const ringColor = new Map(keys.map((k, i) => [k, i % CLASSIC.length]));
    const classic = (gk, p) => { const i = ringColor.get(gk); return hash(p + '~tint') < 0.33 ? CLASSIC_TINT[i] : CLASSIC[i]; };
    const preset = settingOf(this.plugin.settings, 'planetColors'), PRE = PRESETS[preset] || null, fixed = this.plugin.hub.fixedOf();
    const custom = PRE ? null : this.plugin.hub.colorOf(), pal = [], palIx = new Map(), gcol = PRE || preset === 'age' ? null : this.graphColors(fileOf);
    const rpKey = settingOf(this.plugin.settings, 'ringPreset'), RP = RING_PRESETS[rpKey] || null;
    rings.forEach((r, i) => {
      r.tone = preset === 'halloween' ? HALLOWEEN[i % HALLOWEEN.length] : null;
      r.planetCol = PRE ? PRE[i % PRE.length] : CLASSIC[i % CLASSIC.length];
      r.ringCol = RP ? RP[i % RP.length] : null;
    });
    if (this.starSystems && this.starSystems.length) {
      this.starSystems.forEach((sys, i) => {
        sys.color = PRE ? PRE[(i + 1) % PRE.length] : (RP ? RP[(i + 1) % RP.length] : CLASSIC[i % CLASSIC.length]);
      });
    }
    const colorIx = (c) => { let i = palIx.get(c); if (i === undefined) { i = pal.length; pal.push(c); palIx.set(c, i); } return i; };
    const now = Date.now(), views = this.views || {}, at = new Int32Array(N).fill(-1);
    const prev = this.byPath;
    if (prev && prev.size) for (let k = 0; k < nodes.length; k++) {
      const n = nodes[k], o = prev.get(n.path);
      if (o) { o.ring = n.ring; o.th = n.th; o.l = n.l; o.x = n.x; o.y = n.y; o.z = n.z; o.fresh = n.fresh; nodes[k] = o; }
    }
    this.byPath = new Map();
    const plan = preset === 'age' ? agePlan(nodes.filter((n) => n.path !== hub).map((n) => n.path), (p) => { const f = fileOf.get(p); return f && f.stat ? f.stat.mtime : 0; }, now) : null;
    this.ageCount = plan ? plan.count : null;
    const pcW = !!this.pcWant && !!this.palette, palW = this.palette;
    let pcN = 0;
    nodes.forEach((n, k) => {
      const gi = idx.get(n.path), gk = n.path === hub ? '' : grp.groupOf.get(n.path), c0 = n.color, i0 = n.ci;
      n.gi = gi; at[gi] = k;
      n.file = fileOf.get(n.path); n.name = baseName(n.path); n.lname = n.name.toLowerCase();
      n.color = (fixed && fixed(n.path)) || (plan && n.path !== hub && plan.of.get(n.path)) || (PRE ? (n.path === hub ? C.text : PRE[Math.abs(n.ring | 0) % PRE.length]) : (gcol && n.path !== hub && gcol(n.path)) || (custom && custom(n.path)) || (gk ? classic(gk, n.path) : C.text)); n.ci = colorIx(n.color);
      n.colW = pcW && c0 && c0 !== n.color ? c0 : null; n.ciW = pcW && c0 ? i0 : -1; if (n.colW) pcN++;
      n.deg = 0; n.sz = 0; n.gdeg = gdeg[gi]; n.adj = []; n.v = 1; n.promo = 0; n.m = 0; n.qr = 0; n.pl = true; n.px = n.py = -1e4; n.ps = 0; n.pn = 0;
      n.rank = 0; n.sec = -1; n.star = 0; n.wd = 0;
      n.loop = (this.loopBy && this.loopBy.get(n.path)) || 0; n.loopFront = !!(this.loopFront && this.loopFront.includes(n.path));
      n.score = planetScore(n.gdeg, now - (n.file && n.file.stat ? n.file.stat.mtime : 0), views[n.path]);
      this.byPath.set(n.path, n);
    });
    this.palette = pal; this.pcx = pcN ? { at: performance.now(), palW, tones: rings.map((r, i) => (this.rings && this.rings[i] ? this.rings[i].tone : null)) } : null;
    const edges = [];
    for (let k = 0; k < nodes.length; k++) {
      const a = nodes[k], gi = a.gi;
      for (const gj of nbr[gi]) {
        if (gj < gi) continue;
        const kb = at[gj]; if (kb < 0) continue;
        const b = nodes[kb]; edges.push([a, b]); a.deg++; b.deg++; a.adj.push(b); b.adj.push(a);
      }
    }
    for (const n of nodes) n.sz = n.deg;
    const perRing = rings.map(() => []);
    for (const n of nodes) { n.rank = 0; if (n.ring >= 0 && perRing[n.ring]) perRing[n.ring].push(n); }
    for (const list of perRing) { list.sort((a, b) => b.score - a.score || (a.path < b.path ? -1 : 1)); for (let i = 0; i < list.length; i++) list[i].rank = i; }
    this.big = nodes.length > PLANET_ALL || edges.length > BIG_EDGES;
    this.quota = this.big ? Math.max(PLANET_MIN, Math.floor(PLANET_SUM / Math.max(1, rings.length))) : Infinity;
    this.bundles = null; this.sec = null;
    if (this.big) {
      const SEC = 12, ns = rings.length * SEC, sx = new Float64Array(ns), sy = new Float64Array(ns), sz = new Float64Array(ns), sc = new Int32Array(ns);
      for (const n of nodes) {
        if (n.ring < 0 || !n.l) { n.sec = -1; continue; }
        const th = ((n.th % TAU) + TAU) % TAU, s = n.ring * SEC + Math.min(SEC - 1, Math.floor((th / TAU) * SEC));
        n.sec = s; sx[s] += n.l.x; sy[s] += n.l.y; sz[s] += n.l.z; sc[s]++;
      }
      for (let s = 0; s < ns; s++) if (sc[s]) { sx[s] /= sc[s]; sy[s] /= sc[s]; sz[s] /= sc[s]; }
      const pair = new Map();
      for (const [a, b] of edges) {
        if (a.sec < 0 || b.sec < 0 || a.sec === b.sec) continue;
        const key = a.sec < b.sec ? a.sec * ns + b.sec : b.sec * ns + a.sec;
        pair.set(key, (pair.get(key) || 0) + 1);
      }
      const top = [...pair].sort((x, y) => y[1] - x[1] || x[0] - y[0]).slice(0, 150), cmax = top.length ? top[0][1] : 1;
      this.bundles = top.map(([key, c]) => ({ a: Math.floor(key / ns), b: key % ns, c, band: Math.min(3, Math.floor((4 * Math.log(1 + c)) / Math.log(2 + cmax))) }));
      this.sec = { n: ns, x: sx, y: sy, z: sz, c: sc, px: new Float32Array(ns), py: new Float32Array(ns) };
    }
    this.rcs = new Float64Array(rings.length); this.rss = new Float64Array(rings.length);
    this.dK = new Int32Array(nodes.length); this.dOrd = new Int32Array(nodes.length); this.dCnt = new Int32Array(pal.length * 8 + 2);
    this.nodes = nodes; this.edges = edges; this.rings = rings; this.rmax = rmax; this.hubNode = hub ? this.byPath.get(hub) || null : null;
    const FR = F ? this.fit1.rings : rings, FM = F ? this.fit1.rmax : rmax, FI = F ? this.fit1.outerIn : this.outerIn;
    const FN = FR.filter((r) => !r.far);
    this.ext = FN.some((r) => r.giant) ? viewExtent(FN.filter((r) => !r.giant), FM, 1.8 * FM) : viewExtent(FN, FM, FI);
    this.extAll = viewExtent(rings, rmax, Math.max(this.outerMax || 0, 1.75 * rmax), 6);
    this.capped = !!capped;
    this.extLand = capped ? viewExtent(FR.filter((r) => !r.outer), FM, 1.75 * FM, 6) : viewExtent(FN, FM, Math.max(FI || 0, 1.75 * FM), 6);
    this.globeReach = CL.rmax;
    const DB = (m) => Math.max(3400, 1.7 * Math.max(1.8 * CL.rmax, m));
    this.extCore = viewExtent(CL.rings.filter((r) => (!r.outer || (r.giant && !capped)) && !r.far), CL.rmax, 1.75 * CL.rmax, DB(CL.outerMax || 0) / DB(1.75 * CL.rmax));
    this.extOpen = viewExtent(CL.rings, CL.rmax, Math.max(CL.outerMax || 0, 1.75 * CL.rmax), 6);
    { const E = this.ext, O = this.extOpen; if (E && O && !(this.starSystems && this.starSystems.length)) { E.x = Math.min(E.x, 2.1 * O.x); E.up = Math.min(E.up, 2.1 * O.up); } }
    if (this.starSystems && this.starSystems.length) {
      const mE = { x: rmax * 1.08, up: rmax * 0.45, down: rmax * 0.45 };
      if (!this.ext || this.ext.x < mE.x) this.ext = mE;
      if (!this.extAll || this.extAll.x < mE.x) this.extAll = { x: rmax * 1.15, up: rmax * 0.5, down: rmax * 0.5 };
      if (!this.extLand || this.extLand.x < mE.x) this.extLand = { x: rmax * 1.12, up: rmax * 0.48, down: rmax * 0.48 };
      if (!this.extOpen || this.extOpen.x < mE.x) this.extOpen = { x: rmax * 1.12, up: rmax * 0.48, down: rmax * 0.48 };
    }
    if (spc === this.coreSp) {
      this.inRings = rings.filter((r) => (!r.outer || (r.giant && !capped)) && !r.far && !r.fresh && r.radius > 0)
        .map((r) => ({ radius: r.radius, rout: r.rout, spread: r.spread, incl: r.incl, inclFit: r.inclFit, asc: r.asc }));
      this.inRmax = rmax; this.inOm = outerMax || 0; this.extIn = null;
    }
    this.qNodes = null; this.pNodes = null;
    if (this.focus !== null && !this.rings[this.focus]) this.focus = null;
    this.crumbs();
    this.rebuildDue = false; this.landed();
  }
  async graphLoad(poll) {
    try {
      const ad = this.app.vault.adapter, p = `${this.app.vault.configDir}/graph.json`;
      if (poll && ad.stat) { const st = await ad.stat(p); if (!st || st.mtime === this.graphMt) return false; this.graphMt = st.mtime; }
      else if (ad.stat) { const st = await ad.stat(p); this.graphMt = st && st.mtime; }
      const text = (await ad.exists(p)) ? await ad.read(p) : '';
      let sig = '';
      try { sig = JSON.stringify((JSON.parse(text) || {}).colorGroups || []); } catch { sig = ''; }
      if (sig === this.graphSig) return false;
      this.graphSig = sig; this.graphGroups = sig ? parseGraphGroups(text) : [];
      return true;
    } catch { return false; }
  }
  graphPoll() { this.graphLoad(true).then((ch) => { if (ch && this.byPath && this.isClassic()) this.build(); }).catch(() => {}); }
  isClassic() { const v = settingOf(this.plugin.settings, 'planetColors'); return !PRESETS[v] && v !== 'age'; }
  graphColors(fileOf) {
    const G = this.graphGroups;
    if (!G || !G.length) return null;
    const MC = this.app.metadataCache, need = G.some((g) => g.q.meta), lc = (v) => String(v).toLowerCase();
    return graphColorFn(G, (path) => {
      const f = fileOf.get(path), info = { path, name: f && f.name ? f.name : baseName(path) + '.md', tags: [], props: {} };
      const c = need && f && MC.getFileCache ? MC.getFileCache(f) : null;
      if (c) {
        for (const t of c.tags || []) info.tags.push(lc(t.tag).replace(/^#/, ''));
        const fm = c.frontmatter;
        if (fm) for (const k of Object.keys(fm)) {
          const v = fm[k], a = (Array.isArray(v) ? v : [v]).filter((e) => e !== null && e !== undefined && typeof e !== 'object').map(lc);
          info.props[lc(k)] = a;
          if (k === 'tags' || k === 'tag') for (const e of a.flatMap((x) => x.split(/[\s,]+/))) if (e) info.tags.push(e.replace(/^#/, ''));
        }
      }
      return info;
    });
  }
  soon() { this.rebuildDue = true; clearTimeout(this.rebuildT); this.rebuildT = setTimeout(() => { this.reflow(true, true); this.wSoon(); }, 1500); }
  drill(scope) {
    if (!scope) return;
    this.scopes.push(scope); this.afterScope(2.2);
  }
  scopeUp(to = this.scopes.length - 2) {
    if (to < 0 || to >= this.scopes.length - 1) return false;
    this.scopes.length = to + 1; this.afterScope(0.45);
    return true;
  }
  afterScope(z) {
    this.endIntro(); this.cgDrop(); this.lapse = null; this.focus = null; this.hover = null; this.fly = null; this.zoomBack = null; this.keepIn = null;
    this.tracedPath = null; this.tracedSet = null; this.pathAnchor = null;
    this.build();
    this.zoom = z; this.zoomTo = 1;
  }
  regroup() {
    const fr = this.focus !== null && this.rings ? this.rings[this.focus] : null, fname = fr ? fr.name : null;
    this.lapse = null; this.hover = null; this.fly = null;
    this.keepK = this.intro || !this.k ? 0 : this.k * this.zoom;
    this.build();
    const fi = fname === null ? -1 : this.rings.findIndex((r) => r.name === fname);
    this.focus = fi < 0 ? null : fi;
  }
  crumbs() {
    const el = this.crumbEl; if (!el) return;
    el.textContent = '';
    if (this.scopes.length < 2) { el.classList.add('rn-hidden'); return; }
    el.classList.remove('rn-hidden');
    this.scopes.forEach((s, i) => {
      if (i) el.appendChild(document.createElement('i')).textContent = '›';
      const b = el.appendChild(document.createElement('span'));
      b.textContent = i ? s.name : 'Vault';
      if (i < this.scopes.length - 1) { b.className = 'up'; b.title = `Back out to ${i ? s.name : 'the whole vault'} (Backspace)`; b.onclick = () => this.scopeUp(i); }
    });
  }
  back() {
    if (this.focus !== null) this.toggleFocus(this.focus);
    else this.scopeUp();
  }
  syncToggles() {
    for (const m of [this.togEls, this.qtogEls]) for (const [k, b] of m || []) b.classList.toggle('on', !!settingOf(this.plugin.settings, k));
  }
  cycleGrouping() {
    const st = this.plugin.settings, i = GROUP_MODES.indexOf(settingOf(st, 'groupBy'));
    this.plugin.setSetting('groupBy', GROUP_MODES[(i + 1) % GROUP_MODES.length]);
    this.toast(`grouped by ${st.groupBy === 'auto' ? `auto (${this.grouping})` : st.groupBy}`);
  }
  theme() { return THEMES[settingOf(this.plugin.settings, 'theme')] || THEMES.deep; }
  planetScale() { return (this.sv('planetSize') / 100) * 0.7; }
  sv(key) { const e = this.evv && this.evv[key]; return e === undefined ? settingOf(this.plugin.settings, key) : e; }
  globeScale() { return (settingOf(this.plugin.settings, 'globeSize') / 100) * 2; }
  paintTheme() {
    const st = this.plugin.settings, th = settingOf(st, 'theme'), T = this.theme(), cl = this.contentEl.classList, el = this.contentEl.style;
    cl.toggle('rn-paper', th === 'paper'); cl.toggle('rn-dusk', th === 'dusk'); cl.toggle('rn-ember', th === 'ember');
    const vars = [['--rn-t-acc', T.acc], ['--rn-t-acc-r', T.accR], ['--rn-t-line', T.line], ['--rn-t-edge', T.edge], ['--rn-t-glass', T.glass], ['--rn-t-glass2', T.glass2], ['--rn-t-box', T.box], ['--rn-t-bedge', T.bedge]];
    for (const [k, v] of vars) { if (v && th !== 'deep' && th !== 'paper') el.setProperty(k, v); else el.removeProperty(k); }
    this.lumV = null; this.lumSet(this.sv('darkness'));
  }
  lumSet(dk) {
    const v = String(+paperLum(dk).toFixed(3)), el = this.contentEl && this.contentEl.style;
    if (v === this.lumV) return;
    this.lumV = v; if (el && el.setProperty) el.setProperty('--rn-paper-lum', v);
  }
  tgl(key, on) {
    const E = this.tge || (this.tge = {}), want = on ? 1 : 0, now = this.wnow || performance.now();
    let e = E[key];
    if (!e) E[key] = e = { u: want, t: now };
    else if (e.t !== now) { const d = Math.max(0, Math.min(100, now - e.t)) / SET_XF; e.t = now; e.u = want > e.u ? Math.min(1, e.u + d) : Math.max(0, e.u - d); }
    return smooth01(e.u);
  }
  xfStart(wasInk) {
    const cv = this.canvas, el = this.contentEl;
    if (!cv || !cv.width || !el || this.opening() || typeof document === 'undefined') return;
    let O = this.xfCv;
    if (!O || O.parentNode !== el) {
      O = this.xfCv = document.createElement('canvas'); O.className = 'rn-xf';
      if (cv.nextSibling) el.insertBefore(O, cv.nextSibling); else el.appendChild(O);
    }
    if (O.width !== cv.width || O.height !== cv.height) { O.width = cv.width; O.height = cv.height; }
    const g = O.getContext('2d'); g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over'; g.clearRect(0, 0, O.width, O.height); g.drawImage(cv, 0, 0);
    const VF = 'invert(1) hue-rotate(180deg)', lum = paperLum(settingOf(this.plugin.settings, 'darkness'));
    if (wasInk === null) O.style.removeProperty('filter');
    else O.style.filter = wasInk ? `grayscale(1) invert(1) brightness(${lum}) sepia(0.2) hue-rotate(180deg) invert(1) ${VF}` : VF;
    this.xfOp(1);
    this.xf = { at: performance.now(), go: 0 };
  }
  xfOp(f) {
    const O = this.xfCv; if (!O) return;
    O.classList.toggle('rn-xf-off', f <= 0); O.style.opacity = f.toFixed(3);
  }
  xfTick() {
    const X = this.xf, O = this.xfCv, now = this.wnow;
    if (!O) return;
    if (!X) { if (O.width > 1 && now - (this.xfEnd || 0) > XF_DROP) { O.width = 1; O.height = 1; } return; }
    if (!X.go) {
      const ready = !this.glJob && !this.vigJob && this.vig && this.bake && this.bake.done && this.bake.key === this.bakeWant;
      if (ready || now - X.at > XF_HOLD) { X.go = now; if (this.gl && this.gl.at > 0) this.gl.at = now - GLOW_XF; }
    }
    const f = X.go ? 1 - smooth01((now - X.go) / XF_FADE) : 1;
    if (f <= 0.002) { this.xfOp(0); this.xf = null; this.xfEnd = now; return; }
    this.xfOp(f);
  }
  applySetting(key) {
    const later = (ms, fn) => { clearTimeout(this.setT); this.setT = setTimeout(() => { try { fn(); } catch (e) { this.fail('a setting', e); } }, ms); };
    if (key === 'theme') {
      if (this.lastInk !== undefined && !!this.theme().ink !== this.lastInk) { this.xfStart(this.lastInk); this.gl = null; this.glJob = null; this.vig = null; this.vigJob = null; }
      this.paintTheme(); this.liftKey = null;
    }
    else if (key === 'darkness') { this.liftKey = null; this.paintTheme(); }
    else if (key === 'glow') {   }
    else if (key === 'stars') this.starsDirty = true;
    else if (key === 'quality') { this.scale = 0; this.ftimes.length = 0; this.qDrop = null; if (this.resize()) this.redraw(); }
    else if (key === 'groupBy') { this.xfStart(null); this.regroup(); }
    else if (key === 'ringSpacing' || key === 'ringTilt' || key === 'ringRandomTilt' || key === 'ringTiltSeed') later(120, () => this.reflow());
    else if (key === 'belt2' || key === 'extraDisks' || key === 'diskGap' || key === 'diskSpacing') later(120, () => this.reflow(true));
    else if (key === 'multiStar' || key === 'multiStarMin' || key === 'multiStarScale' || key === 'planetFolders') later(120, () => { this.morph = null; this.build(); this.zoomTo = this.zoomLand || this.zoomMin || 0.5; });
    else if (key === 'globeSize') { this.gsFrom = this.gsv === undefined ? 1 : this.gsv; this.gsTo = this.globeScale(); this.gsAt = performance.now(); later(180, () => this.reflow()); }
    else if (key === 'planetColors') { this.paintTheme(); this.hideAgeKey(); clearTimeout(this.pcT); this.pcT = setTimeout(() => { try { this.pcWant = true; this.build(); this.pcWant = false; if (settingOf(this.plugin.settings, 'planetColors') === 'age') this.showAgeKey(); } catch (e) { this.fail('a setting', e); } }, 80); }
    else if (key === 'ringPreset' || key === 'orbitColor') { const rp = RING_PRESETS[settingOf(this.plugin.settings, 'ringPreset')] || null; if (this.rings) this.rings.forEach((r, i) => { r.ringCol = rp ? rp[i % rp.length] : null; }); }
    else if (key === 'exclude') later(600, () => { this.reflow(true); this.wSoon(); });
    else if (key === 'panelWidth') { this.cardsW(settingOf(this.plugin.settings, 'panelWidth')); this.fitBox(); later(300, () => this.mountCards()); }
    else if (key === 'openLoops' || key === 'comets') { this.loopsKey = null; this.workDue = true; }
    else if (key === 'rockets') { const A = this.act; if (A && A.ambAt) A.ambAt = Math.min(A.ambAt, performance.now() + 900); }
    else if (key === 'flyToNotes') { if (!settingOf(this.plugin.settings, 'flyToNotes')) this.cgRelease(); }
    else if (key === 'hints') this.hint();
    this.syncToggles();
    if (this.gear) this.gearSync();
  }
  reflow(hold, settle) {
    const old = this.nodes, rings0 = this.rings, M0 = this.morph, e0 = M0 ? this.morphE : 1;
    if (this.opening() || !old || !old.length || !rings0 || !this.rmax) { this.build(); return; }
    const was = new Map();
    for (let k = 0; k < old.length; k++) { const n = old[k]; if (n.l) was.set(n, [n.x, n.y, n.z]); }
    const rkey = (r) => `${r.name}\u0001${r.outer ? 1 : 0}${r.fresh ? 1 : 0}${r.part || 0}`, rwas = new Map();
    for (const r of rings0) {
      const m = r.m0, line = r.line ? new Float32Array(r.line) : null;
      if (m && m.line && line) for (let j = 0; j < line.length; j++) line[j] = m.line[j] + (line[j] - m.line[j]) * e0;
      rwas.set(rkey(r), { incl: m ? m.incl + (r.incl - m.incl) * e0 : r.incl, radius: m ? m.radius + (r.radius - m.radius) * e0 : r.radius, line, w: r.w || 0, ph: r.ph || 0, hold: r.hold || 0 });
    }
    const from = {};
    for (const f of MORPH_NUM) from[f] = this[f];
    for (const f of MORPH_EXT) from[f] = this[f] ? { ...this[f] } : null;
    const S0 = this.sec, sec0 = S0 ? { n: S0.n, x: S0.x.slice(), y: S0.y.slice(), z: S0.z.slice() } : null;
    const c0 = this.belt2 ? this.belt2.c + this.belt2.dc : null;
    this.build();
    const tm = this.tmNow || 0;
    for (const r of this.rings) { const o = rwas.get(rkey(r)); r.m0 = o || null; r.rr = o ? o.radius : r.radius; if (o) { r.ph = o.ph + ((r.w || 0) - o.w) * tm; r.hold = o.hold; } }
    const N = this.nodes, L = new Float32Array(3 * N.length).fill(NaN);
    for (let k = 0; k < N.length; k++) {
      const n = N[k], p = n.l && was.get(n), r = p && this.rings[n.ring];
      if (!p || !r || !r.w || r.sys) continue;
      const inc = r.m0 ? r.m0.incl : r.incl, ci = Math.cos(inc), si = Math.sin(inc), a = -r.w * tm + (r.ph || 0), c = Math.cos(a), s = Math.sin(a);
      const x0 = p[0] * r.ca - p[2] * r.sa, z1 = p[0] * r.sa + p[2] * r.ca, y1 = p[1], z0 = -y1 * si + z1 * ci;
      L[3 * k] = x0 * c + z0 * s; L[3 * k + 1] = y1 * ci + z1 * si; L[3 * k + 2] = -x0 * s + z0 * c;
    }
    const to = {};
    for (const f of MORPH_NUM) to[f] = this[f];
    for (const f of MORPH_EXT) to[f] = this[f];
    const S1 = this.sec, sec = S1 && sec0 && sec0.n === S1.n ? { a: sec0, b: { x: S1.x.slice(), y: S1.y.slice(), z: S1.z.slice() } } : null;
    const dc = this.belt2 && c0 !== null ? c0 - this.belt2.c : 0;
    const land = !!settle && (!!this.intro || !!(M0 && M0.land) || (this.zoomTo === null && this.zoomLand > 0 && Math.abs(this.zoom / this.zoomLand - 1) < 0.005));
    const kz = hold && !land && !this.intro && this.k && this.zoom ? (M0 && M0.kz) || this.k * this.zoom : 0;
    this.morph = { t0: performance.now(), L0: L, from, to, cur: {}, sec, dc, kz, land };
    this.tickMorph();
  }
  tickMorph() {
    const M = this.morph;
    if (!M) { this.morphE = 1; return; }
    const k = Math.max(0, Math.min(1, (performance.now() - M.t0) / MORPH_MS)), e = k * k * (3 - 2 * k), mix = (a, b) => a + (b - a) * e;
    const end = k >= 1;
    this.morphE = end ? 1 : e;
    for (const f of MORPH_NUM) this[f] = end || typeof M.from[f] !== 'number' ? M.to[f] : mix(M.from[f], M.to[f]);
    for (const f of MORPH_EXT) {
      const a = M.from[f], b = M.to[f];
      if (end || !a || !b) { this[f] = b; continue; }
      const c = M.cur[f] || (M.cur[f] = { x: 0, up: 0, down: 0 });
      c.x = mix(a.x, b.x); c.up = mix(a.up, b.up); c.down = mix(a.down, b.down); this[f] = c;
    }
    for (const r of this.rings || []) {
      const m = r.m0;
      if (!m) continue;
      const inc = end ? r.incl : mix(m.incl, r.incl);
      r.ci = Math.cos(inc); r.si = Math.sin(inc); r.rr = end ? r.radius : mix(m.radius, r.radius);
      if (end) r.m0 = null;
    }
    const S = this.sec, Q = M.sec;
    if (S && Q) for (let i = 0; i < S.n; i++) { S.x[i] = mix(Q.a.x[i], Q.b.x[i]); S.y[i] = mix(Q.a.y[i], Q.b.y[i]); S.z[i] = mix(Q.a.z[i], Q.b.z[i]); }
    if (this.belt2) this.belt2.dc = end ? 0 : M.dc * (1 - e);
    if (end) this.morph = null;
  }
  openGear() {
    if (this.gear) return;
    if (this.vmEl) this.closeVaultMgr();
    const mk = (tag, cls, parent) => { const d = parent.appendChild(document.createElement(tag)); if (cls) d.className = cls; return d; };
    const g = (this.gear = mk('div', 'rn-gear', this.contentEl)), P = this.plugin;
    const head = mk('div', 'rn-gear-head', g);
    mk('span', '', head).textContent = 'SETTINGS';
    const x = mk('span', 'rn-gear-x', head); x.textContent = '✕'; x.title = 'Close (Esc)'; x.onclick = () => this.closeGear();
    this.gearRows = new Map(); this.gearAnchors = []; this.gearTabEls = new Map();
    const tabs = mk('div', 'rn-gtabs', g), find = mk('input', 'rn-gfind', g), body = (this.gearBody = mk('div', 'rn-gbody', g)), items = [], F = [];
    this.gearFind = find;
    let curSec = '';
    wheelScroll(body); body.addEventListener('scroll', () => this.gearLit(), { passive: true });
    for (const name of SETTINGS_TABS) {
      const t = mk('span', 'rn-gtab', tabs); t.textContent = name; t.onclick = () => this.gearTab(name); this.gearTabEls.set(name, t);
      for (const o of settingsOn(name)) items.push([name, o]);
    }
    let lastTab = null;
    for (const [tabName, o] of items) {
      if (o.hidden || (o.only && !this.plugin.settings[o.only])) continue;
      if (tabName !== lastTab) {
        let at = null;
        if (lastTab !== null) { at = mk('div', 'rn-gdiv', body); mk('span', '', at).textContent = tabName; F.push({ el: at, kind: 'div' }); }
        this.gearAnchors.push([tabName, at]); lastTab = tabName; curSec = '';
      }
      if (o.sec) { const s = mk('div', 'rn-gsec', body); s.textContent = o.sec; curSec = o.sec; F.push({ el: s, kind: 'sec' }); continue; }
      const row = mk('div', 'rn-grow', body), lab = mk('div', 'rn-glabel', row);
      const nm = mk('span', '', lab); nm.textContent = o.name;
      if (o.exp) mk('i', 'rn-exp', nm).textContent = 'EXPERIMENTAL';
      const val = mk('b', '', lab);
      let ctl, rst = null;
      if (o.range) {
        ctl = mk('input', 'rn-grange', row); ctl.type = 'range'; ctl.min = String(o.range[0]); ctl.max = String(o.range[1]); ctl.step = String(o.range[2]);
        ctl.addEventListener('input', () => { const x = snapNice(o, +ctl.value); if (x !== +ctl.value) ctl.value = String(x); P.setSetting(o.key, x); });
        const dflt = DEFAULTS[o.key], u = o.unit || '', [lo, hi, st] = o.range;
        rst = mk('span', 'rn-greset', lab); rst.textContent = '↺'; rst.title = `Back to the default, ${dflt}${u}`; lab.insertBefore(rst, val);
        rst.onclick = () => P.setSetting(o.key, dflt);
        ctl.addEventListener('dblclick', () => P.setSetting(o.key, dflt));
        val.className = 'rn-gval'; val.title = 'Click to type the exact number';
        const box = mk('input', 'rn-gnum', lab); box.type = 'text'; box.inputMode = 'decimal'; box.classList.add('rn-hidden');
        const close = (keep) => {
          if (box.classList.contains('rn-hidden')) return;
          box.classList.add('rn-hidden'); val.classList.remove('rn-hidden');
          try { this.contentEl.focus({ preventScroll: true }); } catch {   }
          const x = parseFloat(String(box.value).replace(',', '.'));
          if (keep && Number.isFinite(x)) P.setSetting(o.key, Math.max(lo, Math.min(hi, Math.round((x - lo) / st) * st + lo)));
        };
        val.onclick = () => { val.classList.add('rn-hidden'); box.classList.remove('rn-hidden'); box.value = String(settingOf(P.settings, o.key)); box.focus(); box.select(); };
        box.addEventListener('keydown', (e) => { e.stopPropagation(); if (e.key === 'Enter') { e.preventDefault(); close(true); } else if (e.key === 'Escape') { e.preventDefault(); close(false); } });
        box.addEventListener('blur', () => close(true));
      } else if (o.choice) {
        ctl = mk('div', 'rn-gchoice', row);
        for (const [v, name] of o.choice) { const b = mk('span', '', ctl); b.textContent = name; b.dataset.v = v; b.onclick = () => P.setSetting(o.key, v); }
      } else if (o.toggle) {
        ctl = mk('span', 'rn-gtoggle', lab); ctl.onclick = () => P.setSetting(o.key, !settingOf(P.settings, o.key));
      } else if (o.color) {
        ctl = mk('input', 'rn-gcolor', lab); ctl.type = 'color';
        ctl.style.cssText = 'width:26px;height:18px;padding:0;border:1px solid rgba(232,230,225,0.22);border-radius:2px;background:transparent;cursor:pointer;';
        ctl.addEventListener('input', () => P.setSetting(o.key, ctl.value));
      } else if (o.list) {
        ctl = mk('div', 'rn-chips', row); ctl.paint = folderChips(ctl, this.app, P, o.key);
      } else if (o.act) {
        ctl = mk('span', 'rn-gbtn', lab); ctl.textContent = o.btn || 'Go'; ctl.onclick = () => this.doAct(o.act);
        F.push({ el: row, kind: 'row', o, sec: curSec, tab: tabName }); continue;
      }
      this.gearRows.set(o.key, { o, row, ctl, val, rst });
      F.push({ el: row, kind: 'row', o, sec: curSec, tab: tabName });
    }
    const none = mk('div', 'rn-gnone rn-hidden', body); none.textContent = 'No setting matches';
    settingsFindBox(find, F, none);
    this.gearBtn.classList.add('on'); this.contentEl.toggleClass('rn-gear-on', true);
    this.gearSync();
    this.gearTab(this.gearTabName || 'General', true);
  }
  gearTab(name, now = false) {
    this.gearTabName = name;
    const body = this.gearBody, at = (this.gearAnchors || []).find((a) => a[0] === name);
    for (const [tab, el] of this.gearTabEls || []) el.classList.toggle('on', tab === name);
    if (!body || !at) return;
    const top = at[1] ? Math.max(0, at[1].offsetTop - 2) : 0;
    this.gearGo = performance.now();
    body.scrollTo({ top, behavior: now ? 'instant' : 'smooth' });
  }
  gearLit() {
    const body = this.gearBody, A = this.gearAnchors;
    if (!body || !A || A.length < 2 || performance.now() - (this.gearGo || 0) < 700) return;
    let name = A[0][0];
    for (const [n, el] of A) if (el && el.offsetTop - 2 <= body.scrollTop + 24) name = n;
    if (body.scrollHeight - body.clientHeight - body.scrollTop < 2) name = A[A.length - 1][0];
    if (name === this.gearTabName) return;
    this.gearTabName = name;
    for (const [tab, el] of this.gearTabEls || []) el.classList.toggle('on', tab === name);
  }
  closeGear() {
    if (!this.gear) return;
    this.gear.remove(); this.gear = null; this.gearRows = null; this.gearBody = null; this.gearAnchors = null; this.gearTabEls = null; this.gearFind = null;
    this.gearBtn.classList.remove('on'); this.contentEl.toggleClass('rn-gear-on', false);
    try { this.contentEl.focus({ preventScroll: true }); } catch {   }
  }
  isPinned(path) {
    const arr = this.plugin && this.plugin.settings && this.plugin.settings.pinnedNotes;
    return Array.isArray(arr) && arr.includes(path);
  }
  togglePinNote(path) {
    if (!path || !this.plugin || !this.plugin.settings) return;
    const S = this.plugin.settings;
    if (!Array.isArray(S.pinnedNotes)) S.pinnedNotes = [];
    const idx = S.pinnedNotes.indexOf(path);
    if (idx >= 0) { S.pinnedNotes.splice(idx, 1); this.toast(`unpinned ${baseName(path)}`); }
    else { S.pinnedNotes.unshift(path); this.toast(`pinned ★ ${baseName(path)}`); }
    this.plugin.saveSettings();
    this.syncPinBtn();
    if (this.vmEl) this.renderVaultMgr();
  }
  syncPinBtn() {
    if (!this.pinStarBtn) return;
    const p = this.shown && this.shown !== GRAVE && this.isPinned(this.shown);
    this.pinStarBtn.textContent = p ? '★ PINNED' : '☆ PIN';
    this.pinStarBtn.classList.toggle('on', !!p);
  }
  async createLinkedNote(targetPath, targetName) {
    const dir = targetPath.includes('/') ? targetPath.slice(0, targetPath.lastIndexOf('/')) : '';
    const base = `${dir ? dir + '/' : ''}${targetName} - Note`;
    let path = `${base}.md`, n = 2;
    while (this.app.vault.getAbstractFileByPath(path)) path = `${base} ${n++}.md`;
    try {
      await this.app.vault.create(path, `# ${baseName(path)}\n\nLinked to [[${targetName}]]\n\n`);
      this.toast(`created ${baseName(path)}`);
      setTimeout(() => { this.showNote(path, true, 'click').then(() => this.setEditing(true)).catch(() => {}); }, 250);
    } catch { this.toast('could not create linked note'); }
  }
  hasActiveFilter() {
    const f = this.vFilter;
    return !!(f && ((f.kind && f.kind !== 'all') || f.tag || f.folder));
  }
  matchesFilter(n, now) {
    const f = this.vFilter;
    if (!f) return true;
    if (f.kind === 'recent' && !(n.file && n.file.stat && now - n.file.stat.mtime <= 7 * 86400000)) return false;
    if (f.kind === 'orphans' && (n.gdeg || 0) !== 0) return false;
    if (f.kind === 'tasks' && !n.loop) return false;
    if (f.kind === 'pinned' && !this.isPinned(n.path)) return false;
    if (f.tag) {
      const t = f.tag.toLowerCase();
      const tags = this.vix ? this.vix.tagsOf(n.path) : [];
      if (!tags.some((x) => x === t || x.startsWith(`${t}/`))) return false;
    }
    if (f.folder && !n.path.startsWith(`${f.folder}/`)) return false;
    return true;
  }
  setFilter(patch) {
    this.vFilter = Object.assign({ kind: 'all', tag: '', folder: '' }, this.vFilter || {}, patch);
    if (this.vmBtn) this.vmBtn.classList.toggle('on', !!(this.vmEl || this.hasActiveFilter()));
    if (this.vmEl) this.renderVaultMgr();
  }
  clearFilter() {
    this.vFilter = { kind: 'all', tag: '', folder: '' };
    if (this.vmBtn) this.vmBtn.classList.toggle('on', !!this.vmEl);
    if (this.vmEl) this.renderVaultMgr();
    this.toast('filter cleared');
  }
  openVaultMgr(tab) {
    if (this.gear) this.closeGear();
    if (tab) this.vmTab = tab;
    if (!this.vmTab) this.vmTab = 'Filter';
    if (!this.vmEl) {
      const mk = (tag, cls, parent) => { const d = parent.appendChild(document.createElement(tag)); if (cls) d.className = cls; return d; };
      const g = (this.vmEl = mk('div', 'rn-gear rn-vm', this.contentEl));
      const head = mk('div', 'rn-gear-head', g);
      mk('span', '', head).textContent = 'VAULT MANAGER';
      const x = mk('span', 'rn-gear-x', head); x.textContent = '✕'; x.title = 'Close (Esc)'; x.onclick = () => this.closeVaultMgr();
      this.vmTabsEl = mk('div', 'rn-gtabs', g);
      this.vmBody = mk('div', 'rn-gbody', g);
      wheelScroll(this.vmBody);
    }
    if (this.vmBtn) this.vmBtn.classList.add('on');
    this.renderVaultMgr();
  }
  closeVaultMgr() {
    if (!this.vmEl) return;
    this.vmEl.remove(); this.vmEl = null; this.vmTabsEl = null; this.vmBody = null;
    if (this.vmBtn) this.vmBtn.classList.toggle('on', this.hasActiveFilter());
    try { this.contentEl.focus({ preventScroll: true }); } catch {   }
  }
  renderVaultMgr() {
    if (!this.vmEl || !this.vmBody || !this.vmTabsEl) return;
    const mk = (tag, cls, parent, txt) => { const d = parent.appendChild(document.createElement(tag)); if (cls) d.className = cls; if (txt !== undefined) d.textContent = txt; return d; };
    this.vmTabsEl.textContent = '';
    for (const tb of ['Filter', 'Pinned', 'Health']) {
      const t = mk('span', 'rn-gtab' + (this.vmTab === tb ? ' on' : ''), this.vmTabsEl, tb);
      t.onclick = () => { this.vmTab = tb; this.renderVaultMgr(); };
    }
    const body = this.vmBody;
    body.textContent = '';
    const nodes = (this.nodes || []).filter((n) => n && n.path && n.path !== this.hub);
    const now = Date.now(), f = this.vFilter || { kind: 'all', tag: '', folder: '' };
    if (this.vmTab === 'Filter') {
      const recN = nodes.filter((n) => n.file && n.file.stat && now - n.file.stat.mtime <= 7 * 86400000).length;
      const orphN = nodes.filter((n) => (n.gdeg || 0) === 0).length;
      const taskN = nodes.filter((n) => !!n.loop).length;
      const pinN = (this.plugin.settings.pinnedNotes || []).filter((p) => this.byPath && this.byPath.has(p)).length;
      mk('div', 'rn-vm-sec', body, 'QUICK STATUS');
      const c1 = mk('div', 'rn-vm-chips', body);
      for (const [k, label] of [['all', `All (${nodes.length})`], ['recent', `Recent 7d (${recN})`], ['orphans', `Orphans (${orphN})`], ['tasks', `Tasks (${taskN})`], ['pinned', `★ Pinned (${pinN})`]]) {
        const b = mk('span', 'rn-vm-chip' + (f.kind === k ? ' on' : ''), c1, label);
        b.onclick = () => this.setFilter({ kind: k });
      }
      // Top Tags
      const tagMap = new Map();
      if (this.vix) {
        for (const n of nodes) for (const tg of this.vix.tagsOf(n.path)) {
          const topT = tg.split('/')[0];
          tagMap.set(topT, (tagMap.get(topT) || 0) + 1);
        }
      }
      const topTags = [...tagMap.entries()].sort((a, b) => b[1] - a[1]).slice(0, 14);
      if (topTags.length) {
        mk('div', 'rn-vm-sec', body, 'FILTER BY TAG');
        const ct = mk('div', 'rn-vm-chips', body);
        for (const [tg, cnt] of topTags) {
          const b = mk('span', 'rn-vm-chip' + (f.tag === tg ? ' on' : ''), ct, `#${tg} (${cnt})`);
          b.onclick = () => this.setFilter({ tag: f.tag === tg ? '' : tg });
        }
      }
      // Top Folders
      const fMap = new Map();
      for (const n of nodes) {
        const sl = n.path.indexOf('/');
        if (sl > 0) { const topF = n.path.slice(0, sl); fMap.set(topF, (fMap.get(topF) || 0) + 1); }
      }
      const topFolders = [...fMap.entries()].sort((a, b) => b[1] - a[1]).slice(0, 12);
      if (topFolders.length) {
        mk('div', 'rn-vm-sec', body, 'FILTER BY FOLDER');
        const cf = mk('div', 'rn-vm-chips', body);
        for (const [fld, cnt] of topFolders) {
          const b = mk('span', 'rn-vm-chip' + (f.folder === fld ? ' on' : ''), cf, `${fld} (${cnt})`);
          b.onclick = () => this.setFilter({ folder: f.folder === fld ? '' : fld });
        }
      }
      if (this.hasActiveFilter()) {
        const matchN = nodes.filter((n) => this.matchesFilter(n, now)).length;
        const bar = mk('div', 'rn-vm-foot', body);
        mk('span', '', bar, `${matchN} matching notes`);
        const clr = mk('span', 'rn-gbtn', bar, 'Clear filter');
        clr.onclick = () => this.clearFilter();
      }
    } else if (this.vmTab === 'Pinned') {
      const pins = (this.plugin.settings.pinnedNotes || []).slice();
      mk('div', 'rn-vm-sec', body, `FAVOURITE STARS (${pins.length})`);
      if (!pins.length) {
        mk('div', 'rn-vm-empty', body, 'No pinned notes yet. Right-click any planet or click ☆ PIN inside a note to pin it here.');
      } else {
        for (const p of pins) {
          const row = mk('div', 'rn-vm-row', body);
          const nm = mk('span', 'rn-vm-name', row, `★ ${baseName(p)}`);
          nm.title = p;
          nm.onclick = () => this.goToNote(p);
          const rm = mk('span', 'rn-vm-x', row, '✕');
          rm.title = 'Unpin';
          rm.onclick = (e) => { e.stopPropagation(); this.togglePinNote(p); };
        }
      }
    } else if (this.vmTab === 'Health') {
      const totalN = nodes.length, totalE = (this.edges || []).length;
      const orphans = nodes.filter((n) => (n.gdeg || 0) === 0);
      const avgDeg = totalN ? ((2 * totalE) / totalN).toFixed(1) : '0.0';
      const grid = mk('div', 'rn-vm-grid', body);
      for (const [k, v, warn] of [['NOTES', totalN.toLocaleString('en-GB'), false], ['LINKS', totalE.toLocaleString('en-GB'), false], ['AVG LINKS', avgDeg, false], ['ORPHANS', orphans.length.toLocaleString('en-GB'), orphans.length > 0]]) {
        const box = mk('div', 'rn-vm-stat' + (warn ? ' warn' : ''), grid);
        mk('b', '', box, v); mk('span', '', box, k);
      }
      mk('div', 'rn-vm-sec', body, 'TOP HUB NOTES');
      const hubs = nodes.slice().sort((a, b) => (b.gdeg || 0) - (a.gdeg || 0)).slice(0, 6);
      for (const h of hubs) {
        const row = mk('div', 'rn-vm-row', body);
        mk('span', 'rn-vm-name', row, h.name).onclick = () => this.goToNote(h.path);
        mk('b', 'rn-vm-meta', row, `${h.gdeg || 0} links`);
      }
      if (orphans.length) {
        mk('div', 'rn-vm-sec', body, `ORPHAN NOTES (${orphans.length})`);
        for (const o of orphans.slice(0, 8)) {
          const row = mk('div', 'rn-vm-row', body);
          mk('span', 'rn-vm-name', row, o.name).onclick = () => this.goToNote(o.path);
          mk('b', 'rn-vm-meta warn', row, '0 links');
        }
      }
      mk('div', 'rn-vm-sec', body, 'OLDEST UNTOUCHED');
      const stale = nodes.filter((n) => n.file && n.file.stat).sort((a, b) => a.file.stat.mtime - b.file.stat.mtime).slice(0, 6);
      for (const s of stale) {
        const row = mk('div', 'rn-vm-row', body);
        mk('span', 'rn-vm-name', row, s.name).onclick = () => this.goToNote(s.path);
        mk('b', 'rn-vm-meta', row, agoShort(s.file.stat.mtime, now));
      }
    }
  }
  welcomeAuto() {
    const S = this.plugin.settings;
    if (S.videoTools) return null;
    if (!S.welcomed) return 'full';
    return (S.guideSeen | 0) < GUIDE_V ? 'news' : null;
  }
  welcomeSoon(ms = WELCOME_MS) {
    if (this.welGone || this.welcomeEl || (!this.wantWel && !this.welcomeAuto())) return;
    clearTimeout(this.welT); this.welT = setTimeout(() => this.welcomeTry(), ms);
  }
  welcomeTry() {
    this.welT = 0;
    if (this.welGone || this.welcomeEl || (!this.wantWel && !this.welcomeAuto())) return;
    if (this.intro || this.tour || this.look || this.lapse || this.shown || this.gear || this.helpEl) { this.welcomeSoon(WELCOME_RETRY_MS); return; }
    this.openWelcome(0, this.wantWel ? 'full' : this.welcomeAuto());
  }
  openWelcome(at = 0, kind = 'full') {
    if (this.welGone) return;
    clearTimeout(this.welT); this.welT = 0; this.wantWel = false;
    if (this.tour) this.endTour();
    if (this.look) this.setLook(false);
    this.closeHelp();
    const P = this.plugin;
    const steps = kind === 'news' ? NEWS_STEPS : WELCOME_STEPS;
    if (this.welcomeEl && this.welSteps !== steps) this.closeWelcome();
    this.welSteps = steps;
    const S = P.settings;
    if (!S.welcomed || (S.guideSeen | 0) < GUIDE_V) { S.welcomed = true; S.guideSeen = GUIDE_V; P.saveSettings(); }
    if (!this.welcomeEl) {
      const mk = (tag, cls, parent) => { const d = parent.appendChild(document.createElement(tag)); if (cls) d.className = cls; return d; };
      const w = (this.welcomeEl = mk('div', 'rn-welcome', this.contentEl));
      this.welKick = mk('div', 'rn-wel-kick', w); this.welTitle = mk('div', 'rn-wel-title', w); this.welText = mk('div', 'rn-wel-text', w);
      const foot = mk('div', 'rn-wel-foot', w);
      const skip = mk('span', 'rn-wel-btn rn-wel-skip', foot); skip.textContent = 'SKIP'; skip.title = 'Close (Esc) · "How to use" in the command palette shows it again'; skip.onclick = () => this.closeWelcome();
      this.welDots = mk('span', 'rn-wel-dots', foot);
      steps.forEach((s, i) => { const d = mk('i', '', this.welDots); d.title = s[0]; d.onclick = () => this.welcomeStep(i); });
      this.welBack = mk('span', 'rn-wel-btn rn-wel-back', foot); this.welBack.textContent = '‹ BACK'; this.welBack.onclick = () => this.welcomeStep(this.welAt - 1);
      this.welNext = mk('span', 'rn-wel-btn rn-wel-next', foot); this.welNext.onclick = () => this.welcomeNext();
    }
    this.welcomeStep(at);
  }
  welcomeStep(i) {
    if (!this.welcomeEl) return;
    const steps = this.welSteps || WELCOME_STEPS;
    const n = steps.length; i = Math.max(0, Math.min(n - 1, i | 0)); this.welAt = i;
    const [title, text] = steps[i];
    this.welKick.textContent = `${steps === NEWS_STEPS ? "WHAT'S NEW" : 'RHO NETWORK'} · ${i + 1} / ${n}`; this.welTitle.textContent = title;
    this.welText.textContent = ''; richText(this.welText, text);
    [...this.welDots.children].forEach((d, j) => d.classList.toggle('on', j === i));
    this.welBack.classList.toggle('rn-off', i === 0);
    this.welNext.textContent = i === n - 1 ? 'GOT IT' : 'NEXT ›';
  }
  welcomeNext() { if (this.welAt >= (this.welSteps || WELCOME_STEPS).length - 1) this.closeWelcome(); else this.welcomeStep(this.welAt + 1); }
  closeWelcome() {
    if (!this.welcomeEl) return;
    this.welSteps = null;
    this.welcomeEl.remove(); this.welcomeEl = null; this.welKick = this.welTitle = this.welText = this.welDots = this.welBack = this.welNext = null;
    try { this.contentEl.focus({ preventScroll: true }); } catch {   }
  }
  openHelp() {
    if (this.helpEl || this.look) return;
    if (this.gear) this.closeGear();
    this.closeWelcome();
    const mk = (tag, cls, parent) => { const d = parent.appendChild(document.createElement(tag)); if (cls) d.className = cls; return d; };
    const h = (this.helpEl = mk('div', 'rn-help', this.contentEl));
    const head = mk('div', 'rn-help-head', h); mk('span', 'rn-help-title', head).textContent = 'How to use';
    const x = mk('span', 'rn-help-x', head); x.textContent = '✕'; x.title = 'Close (Esc or ?)'; x.onclick = () => this.closeHelp();
    const quick = mk('div', 'rn-help-quick', h); this.togEls = new Map();
    for (const [key, label, tip] of [['ringNames', 'RINGS', 'Ring names on/off'], ['nearNames', 'NAMES', 'Names of the planets near the mouse on/off']]) {
      const b = mk('span', 'rn-tog', quick); b.textContent = label; b.title = tip;
      b.onclick = () => this.plugin.setSetting(key, !settingOf(this.plugin.settings, key));
      this.togEls.set(key, b);
    }
    for (const [label, tip, go] of [['VIEW', 'Viewing spot: everything else hidden (O; O or Esc to come back)', () => this.setLook(true)],
      ['TOUR', 'Cinematic tour: the camera drifts on its own (A; any key or click ends it)', () => this.startTour()]]) {
      const b = mk('span', 'rn-tog', quick); b.textContent = label; b.title = tip;
      b.onclick = () => { this.closeHelp(false); go(); };
    }
    this.syncToggles();
    const tabs = mk('div', 'rn-help-tabs', h);
    const body = mk('div', 'rn-help-body', h); wheelScroll(body);
    const keys = [...this.plugin.hub.keys.entries()].map(([k, o]) => [k.toUpperCase(), String(o.label || '').toLowerCase()]);
    const sheet = helpSheet(keys), secs = [];
    const show = (i) => {
      this.helpTab = i;
      secs.forEach((s, j) => s.classList.toggle('rn-hidden', j !== i));
      [...tabs.children].forEach((t, j) => t.classList.toggle('on', j === i));
      body.scrollTop = 0;
    };
    sheet.forEach(([sec, rows], i) => {
      const t = mk('span', 'rn-help-tab', tabs); t.textContent = sec; t.onclick = () => show(i);
      const col = mk('div', 'rn-help-sec', body); secs.push(col);
      for (const [k, what] of rows) { const r = mk('div', 'rn-help-r', col); mk('b', '', r).textContent = k; mk('span', '', r).textContent = what; }
    });
    show(Math.max(0, Math.min(sheet.length - 1, this.helpTab | 0)));
    const foot = mk('div', 'rn-help-foot', h); foot.textContent = 'New here? ';
    const again = mk('span', 'rn-help-again', foot); again.textContent = 'The welcome, step by step ›'; again.onclick = () => this.openWelcome(0);
    this.helpBtn.classList.add('on');
  }
  closeHelp(refocus = true) {
    if (!this.helpEl) return;
    const el = this.helpEl; this.helpEl = null; this.helpBtn.classList.remove('on'); this.togEls = new Map();
    el.classList.add('rn-out'); setTimeout(() => el.remove(), 170);
    if (refocus) try { this.contentEl.focus({ preventScroll: true }); } catch {   }
  }
  toggleHelp() { if (this.helpEl) this.closeHelp(); else this.openHelp(); }
  doAct(a) {
    if (a === 'resetColors') { this.plugin.resetColors(); this.toast('colours reset'); return; }
    if (a === 'resetAll') { this.plugin.resetAll(); this.toast('all settings reset'); return; }
    if (a === 'shuffleRingTilt') { this.plugin.shuffleRingTilt(); this.toast('ring tilt randomized'); return; }
    if (a === 'shuffleDiskTilt') { this.plugin.shuffleDiskTilt(); this.toast('disk tilt randomized'); return; }
    if (a === 'shuffleRingColor') { this.plugin.shuffleRingColor(); this.toast('ring colours randomized'); return; }
    if (a === 'shuffleDiskColor') { this.plugin.shuffleDiskColor(); this.toast('disk colours randomized'); return; }
    if (a === 'screenshot') { this.takeScreenshot(); return; }
    if (this.gear) this.closeGear();
    if (a === 'look') this.setLook(true); else if (a === 'tour') this.startTour(); else if (a === 'help') { if (!this.helpEl) this.openHelp(); }
  }
  togglePause() {
    this.paused = !this.paused;
    if (this.pauseBtn) { this.pauseBtn.textContent = this.paused ? 'PLAY' : 'PAUSE'; this.pauseBtn.classList.toggle('on', !!this.paused); }
    this.toast(this.paused ? 'motion paused' : 'motion resumed');
  }
  takeScreenshot() {
    try {
      const cv = this.canvas;
      if (!cv || !cv.width || !cv.height) return;
      const d = new Date(), p2 = (n) => String(n).padStart(2, '0');
      const stamp = `${d.getFullYear()}${p2(d.getMonth() + 1)}${p2(d.getDate())}-${p2(d.getHours())}${p2(d.getMinutes())}${p2(d.getSeconds())}`;
      const a = document.createElement('a');
      a.download = `galaxy-vault-${stamp}.png`;
      a.href = cv.toDataURL('image/png');
      a.click();
      this.toast('screenshot saved (PNG)');
    } catch (e) { this.fail('screenshot', e); }
  }
  gearSync() {
    const S = this.plugin.settings;
    for (const [key, { o, row, ctl, val, rst }] of this.gearRows || []) {
      const v = settingOf(S, key);
      if (o.when && row) row.classList.toggle('rn-hidden', settingOf(S, o.when[0]) !== o.when[1]);
      if (o.range) { if (+ctl.value !== v) ctl.value = String(v); val.textContent = `${v}${o.unit || ''}`; rst.classList.toggle('rn-off', v === DEFAULTS[key]); }
      else if (o.choice) for (const b of ctl.children) b.classList.toggle('on', b.dataset.v === v);
      else if (o.toggle) ctl.classList.toggle('on', !!v);
      else if (o.color) { if (ctl.value !== v) ctl.value = v; if (val) val.textContent = v.toUpperCase(); }
      else if (o.list && ctl.dataset.v !== v.map((s) => s.trim()).filter(Boolean).join('\n')) ctl.paint();
    }
  }
  findNote(q) {
    const V = this.vix; if (!V || !q) return null;
    if (!V.lnames) V.lnames = V.all.map((p) => baseName(p).toLowerCase());
    let best = -1, bt = 9, bd = -1;
    for (let i = 0; i < V.all.length; i++) {
      const nm = V.lnames[i], tier = nm === q ? 0 : nm.startsWith(q) ? 1 : nm.includes(q) ? 2 : 9;
      if (tier < bt || (tier === bt && tier < 9 && V.gdeg[i] > bd)) { best = i; bt = tier; bd = V.gdeg[i]; }
    }
    return bt < 9 ? V.all[best] : null;
  }
  goToNote(path) {
    if (!path) return;
    if (!this.byPath.has(path) && this.scopes.length > 1) { this.scopes.length = 1; this.afterScope(1); }
    this.showNote(path);
  }
  suggSoon() {
    clearTimeout(this.suggT); this.suggTok++; this.suggAt = -1;
    const q = this.query;
    if (q.length < 3) { this.suggHide(); return; }
    this.suggT = setTimeout(() => this.suggest(q), 220);
  }
  suggHide() {
    clearTimeout(this.suggT); this.suggT = 0; this.suggTok++; this.suggRows = []; this.suggAt = -1;
    if (this.suggEl) this.suggEl.classList.add('rn-hidden');
    this.suggBest = []; this.suggPeekAt = -1; this.suggHov = -1; if (this.suggPv) this.suggPv.classList.add('rn-hidden');
  }
  suggPeek(i) {
    const P = this.suggPv, b = this.suggBest && this.suggBest[i]; if (!P) return;
    const vw = this.contentEl && this.contentEl.clientWidth;
    if (!b || (vw && vw < 900)) { this.suggPeekAt = -1; P.classList.add('rn-hidden'); return; }
    if (this.suggPeekAt === i && !P.classList.contains('rn-hidden')) return;
    this.suggPeekAt = i; P.textContent = '';
    const pn = this.byPath && this.byPath.get(b.p), tone = suggTone(pn && pn.color);
    for (const k in tone) P.style.setProperty(k, tone[k]);
    const n = P.appendChild(document.createElement('div')); n.className = 'rn-sugg-pv-n'; n.textContent = baseName(b.p);
    const lines = peekLines(b.text, b.at);
    if (!lines.length) { const e = P.appendChild(document.createElement('div')); e.className = 'rn-sugg-pv-l rn-sugg-pv-e'; e.textContent = 'An empty note'; }
    for (const ln of lines) {
      const l = P.appendChild(document.createElement('div')); l.className = 'rn-sugg-pv-l' + (ln.h ? ' rn-sugg-pv-hd' : '') + (ln.gap ? ' rn-sugg-pv-gap' : '');
      for (const [part, hit] of splitHits(ln.t, this.suggTerms || [])) { const sp = l.appendChild(document.createElement(hit ? 'b' : 'span')); sp.textContent = part; }
    }
    P.classList.remove('rn-hidden');
  }
  async suggest(q) {
    const V = this.vix, tok = this.suggTok; if (!V) return;
    const terms = suggTerms(q);
    if (!terms.length) { this.suggHide(); return; }
    if (!V.byLink) { const o = []; for (let i = 0; i < V.all.length; i++) o.push(i); o.sort((a, b) => V.gdeg[b] - V.gdeg[a]); V.byLink = o; }
    if (!V.lnames) V.lnames = V.all.map((p) => baseName(p).toLowerCase());
    const order = V.byLink, best = [], rd = async (i) => { const f = V.fileOf.get(V.all[i]); if (!f) return ''; try { return await this.app.vault.cachedRead(f); } catch { return ''; } };
    const t0 = performance.now(); let tick = t0, drawn = t0, named = 0;
    for (let s = 0; s < order.length; s += 12) {
      const idx = order.slice(s, s + 12), texts = await Promise.all(idx.map(rd));
      if (tok !== this.suggTok) return;
      for (let k = 0; k < idx.length; k++) {
        const i = idx[k], p = V.all[i];
        if (p === this.shown) continue;
        if (V.lnames[i].includes(q)) { named++; continue; }
        const text = String(texts[k] || '').slice(0, SUGG_READ), hit = contextHit(text.toLowerCase(), terms, q);
        if (!hit) continue;
        const sc = hit.score + Math.log2(1 + V.gdeg[i]);
        if (best.length < 3 || sc > best[best.length - 1].sc) { best.push({ p, sc, text, at: hit.at }); best.sort((a, b) => b.sc - a.sc); if (best.length > 3) best.length = 3; }
      }
      const now = performance.now();
      if (now - tick > 4) { await this.frameYield(); tick = performance.now(); if (tok !== this.suggTok) return; }
      if (now - drawn > 300 && now - t0 > 350 && s + 12 < order.length) { drawn = now; this.suggDraw(best, terms, true, named); }
    }
    this.suggDraw(best, terms, false, named);
  }
  suggDraw(best, terms, busy, named) {
    const E = this.suggEl; if (!E) return;
    E.textContent = '';
    const h = E.appendChild(document.createElement('div')); h.className = 'rn-sugg-h';
    h.textContent = busy ? 'Reading your notes…' : best.length ? 'In your notes' : named ? 'No other note mentions it' : 'No note mentions it';
    this.suggRows = best.map((b) => b.p); this.suggBest = best.slice(); this.suggTerms = terms;
    if (this.suggAt >= best.length) this.suggAt = -1;
    if (!E.onmouseleave) E.onmouseleave = () => { this.suggHov = -1; this.suggPeek(this.suggAt); };
    best.forEach((b, i) => {
      const r = E.appendChild(document.createElement('div')); r.className = 'rn-sugg-r' + (i === this.suggAt ? ' on' : '');
      const pn = this.byPath && this.byPath.get(b.p), tone = suggTone(pn && pn.color);
      for (const k in tone) r.style.setProperty(k, tone[k]);
      const n = r.appendChild(document.createElement('div')); n.className = 'rn-sugg-n'; n.textContent = baseName(b.p);
      const sn = r.appendChild(document.createElement('div')); sn.className = 'rn-sugg-s';
      for (const [part, hit] of splitHits(contextSnippet(b.text, b.at, terms), terms)) {
        const sp = sn.appendChild(document.createElement(hit ? 'b' : 'span')); sp.textContent = part;
      }
      r.onclick = () => this.suggGo(i);
      r.onmouseenter = () => { this.suggHov = i; this.suggPeek(i); };
    });
    E.classList.remove('rn-hidden');
    const keep = this.suggAt >= 0 ? this.suggAt : this.suggHov >= 0 && this.suggHov < best.length ? this.suggHov : -1;
    this.suggPeekAt = -1; this.suggPeek(keep);
  }
  suggMove(d) {
    const n = this.suggRows.length, E = this.suggEl; if (!n || !E || E.classList.contains('rn-hidden')) return false;
    this.suggAt = this.suggAt < 0 ? (d > 0 ? 0 : n - 1) : (this.suggAt + d + n) % n;
    const kids = Array.from(E.children);
    for (let i = 1; i < kids.length; i++) kids[i].classList.toggle('on', i - 1 === this.suggAt);
    this.suggPeek(this.suggAt);
    return true;
  }
  suggOpen() {
    if (this.suggAt < 0 || !this.suggRows[this.suggAt] || !this.suggEl || this.suggEl.classList.contains('rn-hidden')) return false;
    this.suggGo(this.suggAt); return true;
  }
  suggGo(i) { const p = this.suggRows[i]; this.suggHide(); if (p) this.goToNote(p); }

  tapNote(path, single) {
    const t = performance.now(), L = this.rowClickAt;
    if (L && L.path === path && t - L.t < 450) { this.rowClickAt = null; this.openNote(path); return; }
    this.rowClickAt = { path, t };
    single();
  }
  noteCardDbl(el, path) {
    el._dblPath = path;
    if (el._dblSet) return;
    el._dblSet = true;
    el.addEventListener('dblclick', (e) => {
      if (e.target && e.target.closest && e.target.closest('a')) return;
      try { window.getSelection().removeAllRanges(); } catch (_) {}
      if (el._dblPath) this.openNote(el._dblPath);
    });
  }
  card(el, name, state, cls, rows, { down = false, foot = '', ver = null, body = null, onHead = null, headPath = null, tip = '' } = {}) {
    el.textContent = ''; this.cardIn(el); el.classList.toggle('down', down); el.dataset.label = name;
    const head = el.appendChild(document.createElement('div')); head.className = 'rn-head';
    head.title = 'Drag to move it · right-click for its menu';
    const nm = head.appendChild(document.createElement('span')); nm.className = 'rn-hname'; nm.textContent = name;
    if (onHead) { nm.classList.add('go'); nm.onclick = headPath ? () => this.tapNote(headPath, onHead) : onHead; nm.title = headPath ? 'Show this note on the map · double-click to open it' : 'Show this note on the map'; }
    if (ver) { const v = nm.appendChild(document.createElement('span')); v.className = 'rn-ver'; v.textContent = ver.text; v.title = ver.title; }
    if (state) { const st = head.appendChild(document.createElement('span')); st.className = cls || ''; st.textContent = state; }
    for (const r of rows) {
      const row = el.appendChild(document.createElement('div')); row.className = 'rn-kv' + (r.click ? ' click' : '') + (r.flash ? ' flash' : '');
      row.appendChild(document.createElement('span')).textContent = r.k;
      const b = row.appendChild(document.createElement('b')); b.textContent = r.v; if (r.cls) b.className = r.cls;
      if (r.title) row.title = r.title;
      if (r.click && r.path) {
        row.onclick = () => this.tapNote(r.path, r.click);
      } else if (r.click) row.onclick = r.click;
    }
    if (body) el.appendChild(body);
    if (foot) { const f = el.appendChild(document.createElement('div')); f.className = 'rn-foot'; f.textContent = foot; }
    return el;
  }
  setMoons(list) {
    const had = new Map(this.moons.map((m) => [m.key, m]));
    this.moons = list.map((m) => {
      const o = had.get(m.key);
      return Object.assign({
        r: 1.34 + 0.18 * hash(m.id + 'r'), incl: (hash(m.id + 'i') - 0.5) * 0.55,
        asc: hash(m.id + 'a') * TAU, a0: hash(m.id + 'p') * TAU, w: (0.8 + 0.4 * hash(m.id + 'w')) * 1.0e-5, sx: o ? o.sx : -99, sy: o ? o.sy : -99,
      }, m);
    });
  }
  copyText(text, label = 'copied') {
    const done = () => this.toast(label);
    const fallback = () => {
      try {
        const ta = document.body.appendChild(document.createElement('textarea'));
        ta.value = text; ta.select(); const ok = document.execCommand('copy'); ta.remove();
        this.toast(ok ? label : 'could not copy');
      } catch { this.toast('could not copy'); }
    };
    try { navigator.clipboard.writeText(text).then(done, fallback); } catch { fallback(); }
  }
  copy(m) { if (m && m.copy) this.copyText(m.copy, `${m.name} · copied`); }
  toast(text, ms = /^demo/.test(text) ? 5000 : 1600) {
    this.toastEl.textContent = text; this.toastEl.classList.add('show');
    clearTimeout(this.toastT); this.toastT = setTimeout(() => this.toastEl.classList.remove('show'), ms);
  }
  shoot() {
    const W = this.W || 1200, H = this.H || 800, side = Math.random() < 0.5 ? -1 : 1, ang = 0.4 + Math.random() * 0.4;
    this.meteor(W * (0.2 + Math.random() * 0.6), H * (0.04 + Math.random() * 0.2), side > 0 ? ang : Math.PI - ang,
      { speed: Math.min(W, H) * 0.00085, dur: 2400, w: 2.1, a: 1, trail: 1600, sparks: 1 });
  }
  meteor(x, y, heading, o) {
    this.meteors.push({
      t0: performance.now(), last: performance.now(), x, y, heading, turn: (Math.random() - 0.5) * 0.00025, fall: 0,
      speed: o.speed, dur: o.dur, w: o.w, a: o.a, trail: o.trail, train: o.trail * 2.2, sparkRate: o.sparks,
      ph: Math.random() * 9, ph2: Math.random() * 9, pts: [], sparks: [],
    });
  }
  drawMeteors(now) {
    const ctx = this.ctx;
    this.meteors = this.meteors.filter((m) => Number.isFinite(m.x) && Number.isFinite(m.y) && Number.isFinite(m.fall));
    for (const m of this.meteors) {
      const dt = Math.max(0, Math.min(50, now - m.last)), k = Math.max(0, (now - m.t0) / m.dur); m.last = Math.max(m.last, now);
      if (k < 1) {
        const near = 0.25 + 0.75 * Math.pow(k, 1.4);
        for (const h of this.holes) {
          const hx = h.x - m.x, hy = h.y - m.y, d = Math.hypot(hx, hy);
          if (d < h.rs) { m.t0 = now - m.dur; m.swallowed = true; break; }
          if (d < 14 * h.te) { const acc = (0.002 * h.te * h.te) / Math.max(d * d, h.rs * h.rs); m.pvx = (m.pvx || 0) + (hx / d) * acc * dt; m.pvy = (m.pvy || 0) + (hy / d) * acc * dt; }
        }
        for (const w of this.waves || []) {
          const wx = m.x - w.x, wy = m.y - w.y, d = Math.hypot(wx, wy) || 1, push = 0.0004 * Math.exp(-(((d - w.r) / 40) ** 2)) * (1 - 0.6 * Math.min(1, d / w.far));
          if (push > 1e-6) { m.pvx = (m.pvx || 0) + (wx / d) * push * dt; m.pvy = (m.pvy || 0) + (wy / d) * push * dt; m.kick = Math.max(m.kick || 0, push / 0.0004); }
        }
        if (m.kick) m.kick = Math.max(0, m.kick - dt / 600);
        m.x += (Math.cos(m.heading) * m.speed * near + (m.pvx || 0)) * dt;
        m.y += (Math.sin(m.heading) * m.speed * near + m.fall * near + (m.pvy || 0)) * dt;
        const ko = k > 0.7 ? (k - 0.7) / 0.3 : 0, out = 1 - ko * ko * (3 - 2 * ko);
        let glow = Math.min(1, k / 0.45) * out * m.a;
        glow *= 0.8 + 0.2 * Math.sin(now / 17 + m.ph) * Math.sin(now / 41 + m.ph2);
        glow *= 1 + 0.5 * Math.exp(-(((k - 0.62) / 0.05) ** 2)) + 0.6 * (m.kick || 0);
        m.glow = glow; m.wNow = m.w * near * (0.45 + 0.55 * out);
        m.pts.push({ x: m.x, y: m.y, t: now, w: m.wNow, g: Math.min(1.3, glow) });
        if (Math.random() < m.sparkRate * glow * dt * 0.02) {
          const back = m.heading + Math.PI + (Math.random() - 0.5) * 0.9, v = 0.02 + Math.random() * 0.05;
          m.sparks.push({ x: m.x, y: m.y, vx: Math.cos(back) * v, vy: Math.sin(back) * v, t: now, life: 250 + Math.random() * 450, a: glow * (0.5 + 0.5 * Math.random()) });
        }
      }
      if (k >= 1 && !m.endAt) m.endAt = now;
      const EXIT = 900, ex = m.endAt ? Math.min(1, (now - m.endAt) / EXIT) : 0, keep = 1 - ex * ex * (3 - 2 * ex);
      m.pts = keep > 0 ? m.pts.filter((p) => now - p.t < m.train) : [];
      m.sparks = m.sparks.filter((s) => now - s.t < s.life);
      ctx.lineCap = 'round';
      for (let i = 1; i < m.pts.length; i++) {
        const p = m.pts[i], q = m.pts[i - 1], age = now - p.t;
        const linger = 0.13 * p.g * (1 - age / m.train) * keep;
        if (linger > 0.004) { ctx.strokeStyle = rgba(METEOR_GLOW, linger); ctx.lineWidth = p.w * 1.8; ctx.beginPath(); ctx.moveTo(q.x, q.y); ctx.lineTo(p.x, p.y); ctx.stroke(); }
        const f = age / m.trail;
        if (f >= 1) continue;
        const col = f < 0.25 ? METEOR_HOT : f < 0.6 ? METEOR_MID : METEOR_COOL;
        ctx.strokeStyle = rgba(col, p.g * Math.pow(1 - f, 1.6) * 0.9 * keep); ctx.lineWidth = Math.max(0.4, p.w * (1 - 0.7 * f));
        ctx.beginPath(); ctx.moveTo(q.x, q.y); ctx.lineTo(p.x, p.y); ctx.stroke();
      }
      ctx.lineCap = 'butt';
      for (const s of m.sparks) {
        const age = now - s.t; s.vy += 0.00004 * dt; s.x += s.vx * dt; s.y += s.vy * dt;
        ctx.fillStyle = rgba(age < s.life * 0.4 ? METEOR_HOT : METEOR_COOL, s.a * (1 - age / s.life)); ctx.fillRect(s.x, s.y, 1.2, 1.2);
      }
      if (k < 1 && m.glow > 0.02 && Number.isFinite(m.wNow)) {
        const r = m.wNow * 4 + 1.5, hg = ctx.createRadialGradient(m.x, m.y, 0, m.x, m.y, r);
        hg.addColorStop(0, rgba('#ffffff', Math.min(1, 0.95 * m.glow))); hg.addColorStop(0.4, rgba(METEOR_HOT, 0.35 * m.glow)); hg.addColorStop(1, rgba(METEOR_GLOW, 0));
        ctx.fillStyle = hg; ctx.beginPath(); ctx.arc(m.x, m.y, r, 0, TAU); ctx.fill();
      }
    }
    this.meteors = this.meteors.filter((m) => (now - m.t0) / m.dur < 1 || m.pts.length || m.sparks.length);
  }

  openNote(path) { const f = this.app.vault.getAbstractFileByPath(path); if (f) this.app.workspace.getLeaf('tab').openFile(f); }

  async showNote(path, fly = true, how) {
    const f = this.app.vault.getAbstractFileByPath(path);
    if (!f) return;
    if (this.shown !== path && how !== 'pinlink') this.pinNote();
    if (this.shown !== path) { this.flushEdit(); this.edit = null; this.countView(path); this.boxDrag = null; this.scrollFrac = null; }
    this.shown = path; this.keepLayout();
    this.syncTuck();
    this.boxHead();
    this.syncPinBtn();
    const n = this.byPath.get(path);
    if (fly && n && path !== this.hub) {
      if (this.zoomBack == null) this.zoomBack = this.zoomTo !== null ? this.zoomTo : this.zoom;
      this.keepIn = path;
      if (!(how !== 'pinlink' && this.cgStart(n, how || 'open'))) {
        this.cgDrop();
        const A = this.flyAim(n); this.fly = { from: this.yaw, to: A.yaw, at: 0, dur: 900 }; if (A.zoom) this.zoomTo = A.zoom;
      }
    }
    await this.renderBox(true);
  }
  flyAim(n) {
    const base = shortTurn(this.yaw, yawToRight(n)), W = this.W, H = this.H;
    if (!W || W < 980 || !this.k || this.fr) return { yaw: base };
    const keep = { cx: this.cx, cy: this.cy, yaw: this.yaw, waves: this.waves };
    this.cx = W / 2 + SHIFT; this.cy += (this.shiftY || 0) - SHIFT_UP; this.waves = null;
    const { x0, x1, y0, y1 } = this.noteWin();
    const at = (yaw) => { this.yaw = yaw; return this.project(n); }, inside = (p) => p.x > x0 && p.x < x1 && p.y > y0 && p.y < y1;
    const p0 = at(base);
    let best = inside(p0) ? { yaw: base } : null;
    for (let d = 0.03; !best && d <= Math.PI; d += 0.03) {
      const a = at(base + d), b = at(base - d), ia = inside(a), ib = inside(b);
      if (ia || ib) best = { yaw: ia && (!ib || a.y < b.y) ? base + d : base - d };
    }
    if (!best) best = { yaw: base, zoom: Math.max(this.zoomMin || ZOOM_MIN, this.zoom * Math.min(1, (x1 - 40 - this.cx) / Math.max(1, p0.x - this.cx))) };
    Object.assign(this, keep);
    return best;
  }
  boxIn() {
    const B = this.box;
    if (B.classList.contains('open')) return;
    this.boxInAt = performance.now(); B.classList.add('open'); this.syncTuck();
  }
  prerender(path) {
    this.dropPre();
    const f = this.app.vault.getAbstractFileByPath(path);
    if (!f || f.extension !== 'md') { this.pre = { path }; return; }
    const pre = this.pre = { path, mtime: f.stat.mtime };
    pre.ready = (async () => {
      const text = await this.app.vault.cachedRead(f);
      if (pre.dead) return null;
      if (hasChart(text) && !noteCharts(text).length) return null;
      const comp = pre.comp = new Component(), out = document.createElement('div');
      this.stage.appendChild(out); this.addChild(comp);
      await this.drawNote(text, out, path, comp, () => pre.dead);
      if (pre.dead) { this.removeChild(comp); out.remove(); return null; }
      pre.out = out; return pre;
    })().catch(() => null);
  }
  async drawNote(text, out, path, comp, gone) {
    out.rnTall = text.length >= NOTE_TALL;
    const charts = noteCharts(text);
    if (!charts.length) return this.drawText(text, out, path, comp, gone);
    out.rnCharts = [];
    await this.frameYield();
    let from = 0;
    for (const c of charts) {
      if (gone()) return;
      if (/\S/.test(text.slice(from, c.from))) await this.drawText(text.slice(from, c.from), out, path, comp, gone);
      if (gone()) return;
      const el = document.createElement('div'), svg = PLUGIN_CHARTS ? chartEl(c.src, this.chartMeasure()) : null;
      if (svg) {
        const m = document.createElement('div');
        m.className = 'mermaid'; m.appendChild(svg);
        el.className = 'rn-chart'; el.appendChild(m); out.appendChild(el);
        out.rnCharts.push({ el, src: c.src, done: true, quick: true });
      } else {
        const cap = document.createElement('div');
        el.className = 'rn-chart'; el.classList.add('rn-chart-wait'); cap.className = 'rn-chart-cap'; cap.textContent = 'chart drawing';
        el.appendChild(cap); out.appendChild(el);
        out.rnCharts.push({ el, src: c.src });
      }
      from = c.to;
    }
    if (/\S/.test(text.slice(from)) && !gone()) await this.drawText(text.slice(from), out, path, comp, gone);
  }
  chartMeasure() {
    if (this.measurer) return this.measurer;
    const svg = document.createElementNS(XY_NS, 'svg'), t = document.createElementNS(XY_NS, 'text');
    svg.setAttribute('class', 'rn-measure'); svg.appendChild(t); this.stage.appendChild(svg);
    return (this.measurer = (s, f, k) => {
      if (!s) return 0;
      try {
        t.setAttribute('font-size', String(f)); t.textContent = s;
        const b = t.getBBox();
        return k === 'h' ? b.height : b.width;
      } catch (e) { return 0; }
    });
  }
  async mdRender(src, el, path, comp) {
    const r = MarkdownRenderer.render ? await MarkdownRenderer.render(this.app, src, el, path, comp) : await MarkdownRenderer.renderMarkdown(src, el, path, comp);
    for (const c of el.querySelectorAll('pre > code.language-mermaid')) c.parentElement.classList.add('rn-chart-code');
    return r;
  }
  async drawCharts(slots, comp, path, stale, before) {
    let first = !before;
    for (const s of slots) {
      if (s.done) continue;
      await this.frameYield();
      if (first) { first = false; await new Promise((r) => setTimeout(r, CHART_FIRST_MS)); }
      if (stale()) return;
      const cel = document.createElement('div');
      this.stage.appendChild(cel);
      try {
        await this.mdRender(s.src, cel, path, comp);
        await this.settle(cel, 4000, stale);
        if (stale()) return;
        s.el.textContent = '';
        while (cel.firstChild) s.el.appendChild(cel.firstChild);
        s.el.classList.remove('rn-chart-wait'); s.done = true;
      } finally { cel.remove(); }
      await this.frameYield();
      if (!before && !stale() && !this.boxDrag) this.fitNote(true);
    }
  }
  async drawText(text, out, path, comp, gone) {
    const render = (src, el) => this.mdRender(src, el, path, comp);
    const seams = noteSeams(text);
    if (!seams.length) { await render(text, out); return; }
    await this.frameYield();
    let from = 0, lo = 0, want = NOTE_PIECE_FIRST, joined = false;
    while (from < text.length) {
      if (gone()) return;
      const j = seamAfter(seams, from, want, lo), to = j < 0 ? text.length : seams[j].at;
      const a = out.lastElementChild || out.lastChild, el = document.createElement('div'), t0 = performance.now();
      out.appendChild(el);
      await render(text.slice(from, to), el);
      const ms = performance.now() - t0;
      const b = el.firstElementChild || el.firstChild, tag = a && a.tagName;
      if (joined && (tag === 'UL' || tag === 'OL') && b && b.tagName === tag) { while (b.firstChild) a.appendChild(b.firstChild); b.remove(); }
      while (el.firstChild) out.insertBefore(el.firstChild, el);
      el.remove();
      if (j < 0) return;
      joined = seams[j].join;
      want = Math.max(NOTE_PIECE_LO, Math.min(NOTE_PIECE_HI, Math.round((to - from) * NOTE_PIECE_MS / Math.max(ms, 1))));
      from = to; lo = j;
      await this.frameYield();
    }
  }
  frameYield() {
    return new Promise((ok) => {
      let done = false; const go = () => { if (!done) { done = true; ok(); } };
      requestAnimationFrame(() => setTimeout(go, 0)); setTimeout(go, 80);
    });
  }
  dropPre() {
    const P = this.pre; this.pre = null;
    if (!P || P.claimed) return;
    P.dead = true; if (P.out) { this.removeChild(P.comp); P.out.remove(); }
  }
  lateBits(el) {
    let n = 0;
    for (const im of el.querySelectorAll('img')) if (!im.complete) n++;
    n += el.querySelectorAll('pre > code.language-mermaid').length;
    for (const m of el.querySelectorAll('.mermaid')) if (!m.querySelector('svg')) n++;
    return n;
  }
  async settle(el, ms, gone) {
    for (const im of el.querySelectorAll('img')) if (im.loading === 'lazy') im.loading = 'eager';
    const end = performance.now() + ms;
    while (this.lateBits(el) && performance.now() < end && !gone()) await new Promise((r) => setTimeout(r, 40));
  }
  loadShow(name) {
    const L = this.boxLoad;
    L.style.left = `${this.boxRoom().left}px`; this.boxLoadName.textContent = name; L.classList.add('on');
  }
  loadHide() { this.boxLoad.classList.remove('on'); }
  boxHead() {
    const p = this.shown || '';
    for (const b of [this.openBtn, this.editBtn]) b.classList.toggle('rn-hidden', p === GRAVE);
    if (p === GRAVE) { this.boxTitle.textContent = 'Graveyard'; this.boxPath.textContent = `${this.graveyard.length} swallowed by the black hole`; return; }
    this.boxTitle.textContent = p.split('/').pop().replace(/\.md$/, '');
    this.boxPath.textContent = p.includes('/') ? p.slice(0, p.lastIndexOf('/')) : this.app.vault.getName();
  }
  get graveyard() { return this.plugin.hub.graves; }
  gravesChanged() { if (this.shown === GRAVE) { this.boxHead(); this.renderGrave(); } }
  showGraveyard() {
    this.flushEdit(); this.edit = null;
    if (this.shown !== GRAVE) this.boxDrag = null;
    this.shown = GRAVE;
    this.boxIn();
    this.syncTuck(); this.boxHead(); this.renderGrave(); this.fitNote();
  }
  renderGrave() {
    const body = this.boxBody; body.textContent = ''; body.scrollTop = 0; body.rnTall = false;
    if (!this.graveyard.length) { body.appendChild(document.createElement('p')).textContent = 'Nothing here yet. What the black hole swallows lands here.'; return; }
    const list = body.appendChild(document.createElement('div')); list.className = 'rn-grave';
    for (const g of this.graveyard) {
      const row = list.appendChild(document.createElement('div')); row.className = 'rn-grave-row';
      row.appendChild(document.createElement('b')).textContent = g.name;
      const at = new Date(g.at).toLocaleString('en-GB', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' });
      row.appendChild(document.createElement('span')).textContent = g.line || at;
      if (g.copy) { row.title = 'Click to copy'; row.onclick = () => this.copy(g); }
    }
  }
  setLook(on, cue) {
    this.look = !!on; this.contentEl.toggleClass('rn-look', this.look);
    this.cue.textContent = cue || 'VIEWING SPOT · O OR ESC TO COME BACK';
    if (this.look) { this.closeNote(); this.closeHelp(false); this.tip.classList.remove('show'); this.cue.classList.remove('show'); void this.cue.offsetWidth; this.cue.classList.add('show'); this.stir(); }
    else { this.cue.classList.remove('show'); clearTimeout(this.stirT); this.contentEl.toggleClass('rn-stir', false); }
  }
  stir() {
    if (!this.look) return;
    this.contentEl.toggleClass('rn-stir', true); clearTimeout(this.stirT);
    this.stirT = setTimeout(() => this.contentEl.toggleClass('rn-stir', false), 2500);
  }
  toggleLapse() {
    if (this.lapse) { this.lapse = null; return; }
    let n = 0, lo = Infinity, hi = Date.now();
    for (const nd of this.nodes) { const c = nd.file && nd.file.stat && nd.file.stat.ctime; if (c > 0) { n++; if (c < lo) lo = c; if (c > hi) hi = c; } }
    if (n < 2) return;
    this.closeNote(); this.endIntro();
    this.lapse = { t0: performance.now(), from: lo, to: hi };
  }
  startTour() {
    if (this.tour || !this.sky || this.nodes.length < 1) return;
    this.endIntro(); this.cgDrop(); this.closeNote(); if (this.gear) this.closeGear(); this.lapse = null; this.press = null; this.focus = null; this.aim = null; this.fly = null;
    if (this.fr || this.xit) { this.xit = null; this.setFree(null); }
    const wasLook = this.look, t0 = performance.now();
    this.setLook(true, 'TOUR · ANY KEY OR CLICK TO LEAVE');
    clearTimeout(this.stirT); this.contentEl.toggleClass('rn-stir', false); this.contentEl.toggleClass('rn-tour', true);
    this.mouse = { x: -1, y: -1 }; this.overLabel = false; this.overHole = false;
    this.tour = { t0, vt: t0, lr: t0, wasLook, rnd: rng((Math.floor(t0) % 1e6) + 11), last: [], shot: null, n: 0, moved: t0, still: false };
  }
  endTour() {
    const T = this.tour; if (!T) return;
    if (this.fr) this.tourExitStart();
    this.tour = null; this.shotEl.classList.remove('show'); this.contentEl.toggleClass('rn-tour', false); this.contentEl.toggleClass('rn-tour-still', false);
    if (!T.wasLook) this.setLook(false); else { this.cue.classList.remove('show'); this.cue.textContent = 'VIEWING SPOT · O OR ESC TO COME BACK'; }
    this.idleAt = performance.now();
  }
  tourMouse() {
    const T = this.tour; if (!T) return;
    T.moved = performance.now();
    if (T.still) { T.still = false; this.contentEl.toggleClass('rn-tour-still', false); }
  }
  tourIdleDue() {
    const m = settingOf(this.plugin.settings, 'tourIdle');
    if (m === 'off' || performance.now() - this.idleAt < +m * 60000) return false;
    if (typeof document.hasFocus === 'function' && document.hasFocus()) return false;
    return !this.intro && !this.lapse && !this.shown && !this.gear && !this.press && document.activeElement !== this.q && this.nodes.length > 0;
  }
  setFree(o) {
    if (!o) { this.fr = null; return; }
    const rl = o.roll || 0;
    this.fr = { ex: o.ex, ey: o.ey, ez: o.ez, roll: rl, cr: Math.cos(rl), sr: Math.sin(rl), g: o.g, f: 1, nz: 14, dref: o.dref, w: o.w === undefined ? 1 : o.w };
    this.yaw = o.yaw; this.pitch = o.pitch; this.frLens();
  }
  frLens() { const fr = this.fr; if (fr) fr.f = fr.g * this.W; }
  orbitD(zoom) { const Lz = zoom < 1 ? -Math.log(zoom) : 0; return (this.D0 || 3400) * Math.exp((Lz * Lz) / (Lz + 0.5)); }
  tourFree(kind, at) {
    const R = this.rmax || 400, W = this.W, H = this.H, near = this.yaw, k = this.k || 1, TWO_PI = Math.PI * 2;
    const nearest = (y) => y + TWO_PI * Math.round((near - y) / TWO_PI), gOf = (hf) => 0.5 / Math.tan(hf / 2);
    let E, yaw, pitch, roll = 0, g;
    if (kind === 'fglobe') {
      if (!this.bandAt || !this.sky) return null;
      const a = skyAim(this.bandAt.x, this.bandAt.y, this.sky, W, H, 0.5, 0.4, near, 0);
      if (Math.abs(a.yaw - near) > TOUR_SWING) return null;
      E = { x: 0, y: -1.03 * GLOBE_R * (this.gk || 1), z: 0 }; yaw = a.yaw; pitch = -0.22; g = gOf(1.25);
    } else if (at && at.whole && (kind === 'fhorizon' || kind === 'fbelt')) {
      const el = kind === 'fhorizon' ? 0.2 : 0.4, d = Math.max((gOf(1.0) * W) / (CG_FOOT * k * (this.zoomLand || this.zoom || 1)), 1.85 * (this.outerMax || 1.8 * R));
      g = gOf(1.0); roll = kind === 'fbelt' ? 0.1 : 0; E = { x: -d * Math.cos(el), y: -d * Math.sin(el), z: 0 };
      const ox = at.cx - W / 2, oy = at.cy - H / 2, rc = Math.cos(roll), rs = Math.sin(roll);
      const a = freeAim(E, { x: 0, y: 0, z: 0 }, roll, g, W, H, at.cx, at.cy, 0.5 + (ox * rc - oy * rs) / W, 0.5 + (ox * rs + oy * rc) / H); yaw = nearest(a.yaw); pitch = a.pitch;
    } else if (kind === 'fhorizon') {
      E = { x: -1.312 * R, y: -(at ? CG_HZ_EYE : 0.42) * R, z: 0 }; g = gOf(1.2);
      if (at && at.hy !== undefined) { const a = freeAim(E, { x: 0, y: 0, z: 0 }, 0, g, W, H, at.cx, at.cy, at.hx, at.hy); yaw = nearest(a.yaw); pitch = a.pitch - (at.tilt || 0); }
      else { yaw = nearest(-Math.PI / 2); pitch = (5 * Math.PI) / 180; }
    } else if (kind === 'fbelt') {
      const bc = this.belt && Number.isFinite(this.belt.c) ? this.belt.c : 1.75;
      E = { x: -(at ? Math.min(2.6, bc + CG_BELT_OUT) : 2.6) * R, y: -(at ? CG_BELT_EYE : 0.47) * R, z: 0 }; roll = 0.1; g = gOf(1.25);
      const a = freeAim(E, { x: 0, y: 0, z: 0 }, roll, g, W, H, at ? at.cx : W / 2, at ? at.cy : H * FREE_CYP, at ? at.tx : 0.86, at ? at.ty : 0.46); yaw = nearest(a.yaw); pitch = a.pitch - ((at && at.tilt) || 0);
    } else return null;
    return { ex: E.x, ey: E.y, ez: E.z, yaw, pitch, roll, g, dref: Math.max(R, Math.hypot(E.x, E.y, E.z)), zoom: (FREE_KZ * W) / R / k, w: 1, R };
  }
  tourExitStart() {
    const fr = this.fr, z = this.zoomLand || this.zoomMin || INTRO_ZOOM;
    this.xit = { vt: 0, lr: performance.now(), A: { ex: fr.ex, ey: fr.ey, ez: fr.ez, yaw: this.yaw, pitch: this.pitch, roll: fr.roll, g: fr.g, dref: fr.dref, zoom: this.zoom, w: fr.w }, B: orbitEq(this.yaw, REST_PITCH, z, this.orbitD(z), this.k || 1, this.W) };
  }
  tourExit() {
    const X = this.xit, real = performance.now(), dur = X.dur || TOUR_EXIT_MS;
    X.vt += Math.min(TOUR_DT_MAX, Math.max(0, real - X.lr)); X.lr = real;
    const done = X.vt >= dur;
    if (X.soft && !done && !this.fly) {
      const z = this.zoomTo !== null ? this.zoomTo : X.z;
      X.B = orbitEq(this.aim ? this.aim.yaw : X.A.yaw, this.aim ? this.aim.pitch : X.pitch, z, this.orbitD(z), this.k || 1, this.W);
    } else if (done || this.fly || (!X.soft && (this.press || this.aim || this.zoomTo != null || this.canvas.classList.contains('dragging')))) {
      this.xit = null;
      if (done || X.soft) { this.yaw = X.B.yaw; this.pitch = X.B.pitch; this.zoom = X.B.zoom; }
      this.setFree(null);
      return;
    }
    const p = blendPose(X.A, X.B, smooth5(X.vt / dur));
    this.setFree(p); this.zoom = p.zoom;
  }
  noteWin() {
    const W = this.W, H = this.H, B = this.box, up = B.classList.contains('open') && B.offsetWidth > 0;
    return { x0: (up ? B.offsetLeft + B.offsetWidth : Math.min(this.edgeAt(), this.boxRoom().left + 600)) + 40, x1: W - 60, y0: 84, y1: H - 76 };
  }
  ringRank(n) {
    const rs = this.rings, has = new Set(), ids = [];
    for (const m of this.nodes) if (m !== this.hubNode && m.ring !== undefined) has.add(m.ring);
    for (const i of has) if (rs[i]) ids.push(i);
    ids.sort((a, b) => rs[a].radius - rs[b].radius);
    return { rank: ids.indexOf(n.ring), count: ids.length };
  }
  cgStart(n, how) {
    const W = this.W, H = this.H;
    if (PUBLIC || !settingOf(this.plugin.settings, 'flyToNotes') || this.tour || this.look || this.intro || !W || W < 980 || !this.k || !n || n === this.hubNode || n.ring === undefined || !Number.isFinite(n.x)) return false;
    const old = this.cg, rk = this.ringRank(n), kind = old && how !== 'click' ? old.kind : clickKind(rk.rank, rk.count, Math.random());
    const cx = W / 2 + SHIFT, win = this.noteWin();
    let res = null, up = 0, out = 1;
    const rp = Math.hypot(n.x, n.z), atOf = (u, tilt) => (CG_WHOLE ? { cx, cy: H * FREE_CYP - SHIFT_UP - H * u, whole: true } : { cx, cy: H * FREE_CYP - SHIFT_UP - H * u, tx: 0.86, ty: 0.46 - u, hx: cx / W, hy: CG_HZ_Y - u, tilt });
    const outBy = (base, s) => (s > 1 ? { ...base, ex: base.ex * s, ey: base.ey * s, ez: base.ez * s, dref: Math.max(base.dref, (Math.hypot(base.ex, base.ey, base.ez) || 1) * s) } : base);
    let amp = CG_DRIFT;
    for (const u of [CG_UP, CG_UP * 0.75, CG_UP / 2, CG_UP / 4, 0]) {
      const cy = H * FREE_CYP - SHIFT_UP - H * u, base = this.tourFree(kind, atOf(u, 0));
      if (!base) return false;
      for (const K of [0, ...CG_OUTS]) {
        const s = K ? (K * rp) / Math.hypot(base.ex, base.ez || 0) : 1;
        if (K && s <= out) continue;
        res = clickPose(outBy(base, s), n, win, cx, cy, W, this.yaw, this.rmax || 400, CG_DRIFT);
        if (res) { up = u; out = Math.max(1, s); break; }
        if (s > out) out = s;
      }
      if (res) break;
      out = 1;
      if (u === 0) { res = clickPose(base, n, win, cx, cy, W, this.yaw, this.rmax || 400); amp = 0; }
    }
    if (!res) return false;
    let tilt = 0;
    const T = CG_WHOLE ? 0 : CG_TILT[kind] || 0;
    if (T) for (const f of [1, 2 / 3, 1 / 3]) {
      const tb = this.tourFree(kind, atOf(up, T * f));
      const r2 = tb && clickPose(outBy(tb, out), n, win, cx, H * FREE_CYP - SHIFT_UP - H * up, W, this.yaw, this.rmax || 400, amp);
      if (r2) { res = r2; tilt = T * f; break; }
    }
    const fr = this.fr, k = this.k || 1;
    const A = fr ? { ex: fr.ex, ey: fr.ey, ez: fr.ez, yaw: this.yaw, pitch: this.pitch, roll: fr.roll, g: fr.g, dref: fr.dref, zoom: this.zoom, w: fr.w } : orbitEq(this.yaw, this.pitch, this.zoom, this.orbitD(this.zoom), k, W);
    this.cg = { A, B: res.pose, kind, path: n.path, vt: 0, lr: performance.now(), back: old ? old.back : { pitch: fr ? REST_PITCH : this.pitch }, W, H, d: res.d, up, out, tilt };
    this.xit = null; this.fly = null; this.aim = null; this.zoomTo = null;
    return true;
  }
  cgCam() {
    const C = this.cg, real = performance.now();
    C.vt += Math.min(34, Math.max(0, real - C.lr)); C.lr = real;
    this.aim = null; this.fly = null; this.zoomTo = null;
    const n = this.shown && this.byPath.get(this.shown);
    if (!n) { this.cgRelease(); return; }
    if ((C.W !== this.W || C.H !== this.H) && this.steady()) { C.W = this.W; C.H = this.H; this.cgStart(this.byPath.get(C.path) || n, 'resize'); return this.cg ? this.cgCam() : undefined; }
    const e = C.vt, w = e < CG_IN_MS ? smooth5(e / CG_IN_MS) : 1;
    const p = w < 1 ? blendPose(C.A, C.B, w) : driftPose(C.B, e - CG_IN_MS, CG_DRIFT, CG_DRIFT_SP);
    this.setFree(p); this.zoom = p.zoom;
  }
  cgDrop() {
    const C = this.cg;
    this.cg = null;
    if (!C || !this.fr) return;
    this.xit = null; this.pitch = C.back.pitch; this.zoom = this.zoomBack != null ? this.zoomBack : this.zoomLand || this.zoomMin || INTRO_ZOOM; this.setFree(null);
  }
  cgRelease() {
    const C = this.cg, fr = this.fr;
    if (!C) return null;
    this.cg = null;
    if (!fr) return null;
    const z = this.zoomBack != null ? this.zoomBack : this.zoomLand || this.zoomMin || INTRO_ZOOM, pitch = C.back.pitch;
    this.xit = { vt: 0, lr: performance.now(), dur: CG_OUT_MS, soft: true, z, pitch, A: { ex: fr.ex, ey: fr.ey, ez: fr.ez, yaw: this.yaw, pitch: this.pitch, roll: fr.roll, g: fr.g, dref: fr.dref, zoom: this.zoom, w: fr.w }, B: orbitEq(this.yaw, pitch, z, this.orbitD(z), this.k || 1, this.W) };
    return { z };
  }
  tourCan(kind) {
    if (kind === 'horizon') return !!(this.holeSpot && settingOf(this.plugin.settings, 'blackHole'));
    if (kind === 'milky') return !!this.bandAt;
    if (kind === 'ring') return this.tourRings().length > 0;
    if (TOUR_FREE_KINDS.includes(kind)) return !!this.tourFree(kind);
    return true;
  }
  tourRings() { const out = []; this.rings.forEach((r, i) => { if (r && (r.count || 0) >= 3 && r.name) out.push(i); }); return out; }
  tourNext(now) {
    const T = this.tour, R = T.rnd, W = this.W, H = this.H;
    let dir = T.dir === undefined ? (R() < 0.5 ? -1 : 1) : (R() < 0.2 ? -T.dir : T.dir);
    const seen = T.seen || (T.seen = {});
    let pull = null, pullK = null;
    const sk = ['horizon', 'milky'].filter((k) => TOUR_KINDS.includes(k));
    for (const k of sk) {
      if (!this.tourCan(k)) continue;
      const at = k === 'horizon' ? this.holeSpot : this.bandAt, o = skyAim(at.x, at.y, this.sky, W, H, 0.5, 0.4, this.yaw, 0).yaw - this.yaw;
      const s = seen[k] === undefined ? -99 : seen[k], sp = pullK === null ? 0 : (seen[pullK] === undefined ? -99 : seen[pullK]);
      if (pullK === null || s < sp || (s === sp && Math.abs(o) < Math.abs(pull))) { pull = o; pullK = k; }
    }
    const far = pull !== null && Math.abs(pull) > TOUR_SWING * 0.8 && R() < 0.9;
    if (far) dir = pull > 0 ? 1 : -1;
    const aims = {};
    for (const k of sk) {
      if (!this.tourCan(k)) continue;
      const at = k === 'horizon' ? this.holeSpot : this.bandAt;
      const a = skyAim(at.x, at.y, this.sky, W, H, k === 'horizon' ? (dir > 0 ? 0.34 : 0.66) : 0.5, k === 'horizon' ? 0.4 : 0.42, this.yaw, TOUR_AIM_HW);
      if (Math.abs(a.yaw - this.yaw) <= TOUR_SWING) aims[k] = a;
    }
    const free = {};
    for (const k of TOUR_FREE_KINDS) { const f = this.tourFree(k); if (f) free[k] = f; }
    const near = sk.filter((k) => aims[k] && !T.last.includes(k) && (seen[k] === undefined || T.n - seen[k] >= 4));
    const all = TOUR_KINDS.filter((k) => k !== 'top' && (TOUR_FREE_KINDS.includes(k) ? free[k] : this.tourCan(k) && (k !== 'horizon' && k !== 'milky' || aims[k])) && (k !== 'skim' || this.pitch <= 0.9));
    const topDue = TOUR_KINDS.includes('top') && T.n >= 2 && !T.last.includes('top') && (seen.top === undefined || T.n - seen.top >= 10) && R() < 0.35;
    const fast = far && Math.abs(pull) > TOUR_SWING * 1.5 && R() < 0.5 ? all.filter((k) => (k === 'skim' || k === 'orbit') && !T.last.includes(k)) : [];
    const first = T.n === 0, pool0 = first ? all.concat(TOUR_KINDS.includes('top') ? ['top'] : []) : all;
    const lastC = T.last[0] === 'crane' || T.last[0] === 'crane3' ? T.last.concat('crane', 'crane3') : T.last;
    let kind = first ?pool0[Math.min(pool0.length - 1, Math.floor(R() * pool0.length))] : topDue ? 'top' : near.length && R() < 0.4 ? near[Math.min(near.length - 1, Math.floor(R() * near.length))] : tourPick(R, lastC, fast.length ? fast : all);
    T.last = [kind, ...T.last].slice(0, 3);
    if (kind === 'horizon' || kind === 'milky' || kind === 'top') seen[kind] = T.n;
    const isFree = TOUR_FREE_KINDS.includes(kind), span = (m) => m[0] + R() * (m[1] - m[0]);
    let dur = span(kind === 'crane' || kind === 'crane3' ? TOUR_CRANE_MS : isFree ? TOUR_FREE_MS : TOUR_SHOT_MS);
    const mid = { orbit: 0.35, crane: 0.88, crane3: 0.88, ring: 0.65 }[kind], up = mid === undefined ? R() < 0.6 : R() < 0.2 ? !(this.pitch < mid) : this.pitch < mid;
    const P = { yaw0: this.yaw + (first && !isFree ? (R() * 2 - 1) * TOUR_START_SWING : 0), zmin: Math.max(this.zoomMin || ZOOM_MIN, (this.zoomLand || 0) * TOUR_LAND), wmin: this.zoomMin || ZOOM_MIN, zmax: this.zoomMax || 3.2, dir, up, aimYaw: this.yaw, aimPitch: REST_PITCH };
    if (aims[kind]) { P.aimYaw = aims[kind].yaw; P.aimPitch = Math.max(TOUR_PITCH[0] + 0.04, Math.min(0.8, aims[kind].pitch)); }
    if (isFree) P.fp = free[kind];
    P.zo = isFree || kind === 'crane' || kind === 'ring' || kind === 'flat' || kind === 'milky' ? 0 : kind === 'top' ? (R() < 0.5 ? TOUR_FAR_TOP : 0) : R() < 1 / 7 ? 0 : -(0.12 + 0.08 * R());
    if (TOUR_ZT[kind]) P.zo = 0;
    P.rj = kind === 'crane' || kind === 'crane3' || isFree ? 1 : 0.85 + 0.3 * R();
    P.pj = kind === 'orbit' || kind === 'skim' || kind === 'dive' ? (R() * 2 - 1) * (TOUR_ZT[kind] ? 0.03 : 0.08) : 0;
    let name = TOUR_NAMES[kind], ring;
    if (kind === 'ring') {
      const ids = this.tourRings(); ring = ids[Math.min(ids.length - 1, Math.floor(R() * ids.length))];
      const rg = this.rings[ring]; P.rz = Math.max(1, Math.min(2.4, (this.rmax * 0.95) / (rg.radius + (rg.rout || rg.spread * (REACH + 0.1)) + 30))); name = `RING · ${String(rg.name).toUpperCase().slice(0, 28)}`;
    }
    const prev = T.shot, p0 = tourBase(kind, 0, 0, P), fany = isFree || !!(prev && TOUR_FREE_KINDS.includes(prev.kind));
    P.y0 = this.yaw; P.p0 = this.pitch; P.f0 = this.zoom;
    const own = !prev && !fany; if (own) P.gz = TOUR_ZOOM_IN_MS;
    const dY = Math.abs(p0.yaw - this.yaw), dP = Math.abs(p0.pitch - this.pitch), dZ = own ? 0 : Math.abs(Math.log(p0.zoom / this.zoom));
    P.go = fany ? 0 : Math.round(Math.min(TOUR_GO[1], TOUR_GO[0] + 6500 * dY + 9000 * dP + 5000 * dZ));
    const old = prev ? { kind: prev.kind, p: prev.p, t0: prev.t0, dur: prev.dur } : { still: true, yaw: this.yaw, pitch: this.pitch, zoom: this.zoom, v: this.spinV || 0, t0: now };
    const blend = fany ? Math.round(TOUR_GLIDE_FREE + Math.min(8000, 2500 * dY)) : Math.round(TOUR_GLIDE_MS + Math.min(TOUR_GLIDE_MORE, 1000 * dY + 900 * dP + 700 * dZ + (T.dir !== undefined && dir !== T.dir ? 2500 : 0)));
    if (isFree) dur = Math.max(dur, blend + 25000);
    T.dir = dir;
    T.shot = { kind, t0: now, dur, p: P, n: T.n, blend, old, ring };
    T.n++;
    this.shotEl.textContent = name; this.shotEl.classList.remove('show'); void this.shotEl.offsetWidth; this.shotEl.classList.add('show');
  }
  tourCam() {
    const T = this.tour, real = performance.now();
    const gap = real - T.lr;
    T.vt += gap > TOUR_HIDDEN_MS ? 17 : Math.min(TOUR_DT_MAX, Math.max(0, gap)); T.lr = real;
    const now = T.vt;
    if (!T.shot || now - T.shot.t0 >= T.shot.dur) this.tourNext(now);
    const S = T.shot, e = now - S.t0, P = tourPose(S.kind, Math.min(1, e / S.dur), e, S.p), bl = e < S.blend, w = bl ? smooth5(e / S.blend) : 1;
    const O = S.old, eo = now - O.t0;
    const o = bl ? (O.still ? { yaw: O.yaw + O.v * eo, pitch: O.pitch, zoom: O.zoom } : tourPose(O.kind, Math.min(1, eo / O.dur), eo, O.p)) : null;
    this.aim = null; this.fly = null; this.zoomTo = null;
    if (!P.fp && !(o && o.fp)) {
      let yaw = P.yaw, pitch = P.pitch, zoom = P.zoom;
      if (o) {
        yaw = o.yaw + (P.yaw - o.yaw) * w; pitch = o.pitch + (P.pitch - o.pitch) * w;
        if (!(S.p.gz && O.still)) zoom = Math.exp(Math.log(o.zoom) + (Math.log(zoom) - Math.log(o.zoom)) * w);
      }
      if (this.fr) this.setFree(null);
      this.yaw = yaw; this.pitch = pitch; this.zoom = zoom;
    } else {
      const k = this.k || 1, W = this.W, pose = (q) => q.fp ? q.fp : orbitEq(q.yaw, q.pitch, q.zoom, this.orbitD(q.zoom), k, W);
      const p = o ? blendPose(pose(o), pose(P), w) : pose(P);
      this.setFree(p); this.zoom = p.zoom;
    }
    const still = real - T.moved >= TOUR_STILL_MS;
    if (still !== T.still) { T.still = still; this.contentEl.toggleClass('rn-tour-still', still); }
  }
  closeNote() {
    this.dropPin(true);
    this.flushEdit(); this.boxToken++;
    if (this.shown) this.keepLayout();
    this.edit = null; this.shown = null; this.fitFor = null; this.boxDrag = null; this.box.classList.remove('open', 'rn-loading', 'rn-glide', 'rn-warm', 'rn-measure-w'); this.boxBody.textContent = ''; this.boxBody.rnTall = false; if (this.boxComp) { this.removeChild(this.boxComp); this.boxComp = null; } this.syncTuck();
    this.loadHide(); this.keepIn = null;
    this.cgRelease();
    if (this.zoomBack != null) { if (Math.abs(Math.log(this.zoomBack / this.zoom)) > 0.01) this.zoomTo = this.zoomBack; this.zoomBack = null; }
  }
  async renderBox(toTop) {
    if (this.shown === GRAVE) return this.renderGrave();
    const path = this.shown, f = path && this.app.vault.getAbstractFileByPath(path);
    if (!f) return;
    if (this.editing) return this.renderEditor(f);
    this.edit = null;
    const token = ++this.boxToken, B = this.box, gone = () => token !== this.boxToken || this.shown !== path;
    if (B.classList.contains('open')) B.classList.add('rn-loading'); else this.loadShow(f.basename);
    let out = null;
    try {
      let comp = null;
      const P = this.pre;
      if (P && P.path === path && P.mtime === f.stat.mtime) { P.claimed = true; this.pre = null; const got = await P.ready; if (got) { comp = got.comp; out = got.out; } }
      if (!out) {
        const text = await this.app.vault.cachedRead(f);
        if (gone()) return;
        comp = new Component(); out = document.createElement('div');
        this.stage.appendChild(out); this.addChild(comp);
        await this.drawNote(text, out, path, comp, gone);
      }
      await this.settle(out, 1500, gone);
      const redraw = !toTop && this.boxDrawn === path && this.boxSlots.length > 0, pend = out.rnCharts || [];
      if (!redraw && !gone() && pend.some((s) => !s.done)) await this.drawCharts(pend, comp, path, gone, true);
      if (gone()) { this.removeChild(comp); return; }
      const keep = toTop ? 0 : this.boxBody.scrollTop;
      const was = !toTop && this.boxDrawn === path ? this.boxSlots : [];
      if (this.boxComp) this.removeChild(this.boxComp);
      this.boxComp = comp;
      const sw0 = performance.now();
      if (!(await this.fillBox(out, toTop, gone))) return;
      const swMs = performance.now() - sw0;
      this.boxBody.rnTall = !!out.rnTall;
      const slots = this.boxSlots = out.rnCharts || []; this.boxDrawn = path;
      slots.forEach((s, i) => {
        const o = was[i];
        if (!o || !o.done || s.quick || !s.el.parentNode) return;
        s.el.parentNode.insertBefore(o.el, s.el); s.el.remove();
        s.el = o.el; s.done = o.src === s.src;
      });
      B.classList.remove('rn-loading'); this.loadHide();
      if (toTop) { const b = this.boxBody; b.classList.add('rn-fresh'); void b.offsetWidth; b.classList.remove('rn-fresh'); }
      this.boxIn();
      B.classList.remove('rn-warm');
      const ft0 = performance.now(); this.fitNote(); B.classList.remove('rn-measure-w'); const fitMs = performance.now() - ft0;
      this.boxBody.scrollTop = keep;
      this.keepPlace();
      const FL = this.lastFill;
      if (toTop && FL && Math.max(FL.worst, fitMs) > 12 && (this.slowOpens = (this.slowOpens || 0) + 1) <= 6) this.note(`slow open of ${path}: ${FL.blocks} blocks in ${FL.slices} slices (worst ${FL.worst.toFixed(0)} ms, ${swMs.toFixed(0)} ms all told), fitting ${fitMs.toFixed(0)} ms`);
      if (slots.some((s) => !s.done)) {
        const gone2 = () => this.boxComp !== comp || this.shown !== path || this.editing;
        this.drawCharts(slots, comp, path, gone2).catch((e) => this.note(`ERROR drawing a chart in ${path}: ${e && e.message ? e.message : e}`));
      }
      if (this.lateBits(this.boxBody)) {
        const stale = () => this.boxComp !== comp || this.shown !== path;
        this.settle(this.boxBody, 4000, stale).then(() => { if (!stale() && !this.boxDrag) this.fitNote(true); });
      }
    } catch (e) { this.note(`ERROR showing ${path}: ${e && e.message ? e.message : e}`); } finally {
      if (out) out.remove();
      if (token === this.boxToken) { this.loadHide(); B.classList.remove('rn-loading', 'rn-warm', 'rn-measure-w'); }
    }
  }
  async fillBox(out, toTop, gone) {
    const B = this.box, b = this.boxBody, blocks = (out.children || []).length, L = this.lastFill = { blocks, slices: 1, worst: 0 };
    if (!toTop || blocks < BOX_SLICE_N) { b.textContent = ''; while (out.firstChild) b.appendChild(out.firstChild); return true; }
    const warm = !B.classList.contains('open'), tok = this.boxToken;
    if (warm) B.classList.add('rn-warm', 'rn-measure-w');
    b.textContent = '';
    let n = 8, ok = true, done = false; L.slices = 0;
    try {
      while (out.firstChild) {
        if (gone()) { ok = false; break; }
        const t = performance.now();
        for (let i = 0; i < n && out.firstChild; i++) b.appendChild(out.firstChild);
        void b.offsetHeight;
        const ms = performance.now() - t; L.slices++; if (ms > L.worst) L.worst = ms;
        n = Math.max(2, Math.min(400, Math.round(n * NOTE_PIECE_MS / Math.max(ms, 0.5))));
        if (out.firstChild) await this.frameYield();
      }
      done = ok;
    } finally { if (warm && !done && tok === this.boxToken) B.classList.remove('rn-warm', 'rn-measure-w'); }
    return ok;
  }
  keepPlace() {
    const f = this.scrollFrac, b = this.boxBody; this.scrollFrac = null;
    if (f != null) b.scrollTop = f * Math.max(0, b.scrollHeight - b.clientHeight);
  }
  boxClick(e, from = this.shown || '', fromPin = false) {
    const a = e.target.closest && e.target.closest('a.internal-link');
    if (!a) return;
    e.preventDefault(); e.stopPropagation();
    const link = (a.getAttribute('data-href') || a.getAttribute('href') || '').split('#')[0].split('|')[0];
    if (!link) return;
    const dest = this.app.metadataCache.getFirstLinkpathDest(link, from || '');
    if (!dest) return;
    if (dest.extension === 'md') this.showNote(dest.path, true, fromPin ? 'pinlink' : undefined);
    else this.app.workspace.getLeaf('tab').openFile(dest);
  }
  loadViews() { try { const v = JSON.parse(window.localStorage.getItem(`${KEY}-views:${this.app.vault.getName()}`)); this.views = v && typeof v === 'object' ? v : {}; } catch { this.views = {}; } this.topAt = 0; }
  saveViews() { try { window.localStorage.setItem(`${KEY}-views:${this.app.vault.getName()}`, JSON.stringify(this.views)); } catch {   } }
  countView(path) { this.views[path] = (this.views[path] || 0) + 1; this.topAt = 0; clearTimeout(this.viewsT); this.viewsT = setTimeout(() => this.saveViews(), 2000); }
  topNames() {
    if (this.top && performance.now() - this.topAt < 5000) return this.top;
    const pin = this.plugin.hub.allPins();
    const most = Object.keys(this.views).filter((p) => this.views[p] >= 5 && !pin.includes(p) && p !== this.hub).sort((a, b) => this.views[b] - this.views[a]);
    this.top = new Set(pin.concat(most).slice(0, 10));
    this.topAt = performance.now();
    return this.top;
  }
  loadFlag(name) { try { return window.localStorage.getItem(`${KEY}-${name}:${this.app.vault.getName()}`) === '1'; } catch { return false; } }
  saveFlag(name, on) { try { window.localStorage.setItem(`${KEY}-${name}:${this.app.vault.getName()}`, on ? '1' : '0'); } catch {   } }
  loadGone() {
    try { const o = JSON.parse(window.localStorage.getItem(`${KEY}-loopsgone:${this.app.vault.getName()}`) || '{}'); return new Map(Object.entries(o && typeof o === 'object' ? o : {}).filter(([, k]) => typeof k === 'number')); } catch { return new Map(); }
  }
  saveGone() { try { window.localStorage.setItem(`${KEY}-loopsgone:${this.app.vault.getName()}`, JSON.stringify(Object.fromEntries(this.loopsGone))); } catch {   } }
  syncEditBtn() {
    const b = this.editBtn; if (!b) return;
    b.classList.toggle('on', this.editing); b.textContent = this.editing ? '✎ EDITING' : '✎ EDIT'; b.setAttribute('aria-pressed', this.editing ? 'true' : 'false');
    b.title = this.editing ? 'You are writing in this note: what you type is saved as you go. Click to go back to reading.' : 'Click to write in this note here (it opens as plain text you can type in).';
  }
  setEditing(on) {
    this.flushEdit();
    const b = this.boxBody, room = b.scrollHeight - b.clientHeight;
    this.scrollFrac = room > 0 ? b.scrollTop / room : 0;
    this.editing = on; this.saveFlag('edit', on); this.syncEditBtn();
    if (this.shown && this.shown !== GRAVE) this.renderBox(false);
    this.syncTuck();
  }
  async renderEditor(f) {
    if (this.edit && this.edit.dirty) await this.flushEdit();
    const token = ++this.boxToken;
    try {
      const text = await this.app.vault.read(f);
      if (token !== this.boxToken || this.shown !== f.path) return;
      if (this.boxComp) { this.removeChild(this.boxComp); this.boxComp = null; }
      this.boxBody.textContent = ''; this.boxBody.scrollTop = 0; this.boxBody.rnTall = text.length >= NOTE_TALL;
      const wrap = this.boxBody.appendChild(document.createElement('div')); wrap.className = 'rn-editwrap';
      const paint = wrap.appendChild(document.createElement('div')); paint.className = 'rn-editpaint';
      const area = wrap.appendChild(document.createElement('textarea'));
      area.className = 'rn-edit'; area.spellcheck = false; area.value = text;
      const draw = () => {
        const fr = document.createDocumentFragment();
        for (const [c, s] of editRuns(area.value)) { if (!c) { fr.appendChild(document.createTextNode(s)); continue; } const sp = fr.appendChild(document.createElement('span')); sp.className = c; sp.textContent = s; }
        fr.appendChild(document.createTextNode('​'));
        paint.replaceChildren(fr);
      };
      const E = this.edit = { path: f.path, base: text, area, dirty: false, draw };
      draw();
      area.addEventListener('input', () => { draw(); E.dirty = true; clearTimeout(this.editT); this.editT = setTimeout(() => this.flushEdit(), 600); });
      area.addEventListener('scroll', () => { if (area.scrollTop) area.scrollTop = 0; });
      area.addEventListener('keydown', (e) => { e.stopPropagation(); if (e.key === 'Escape') { e.preventDefault(); area.blur(); this.contentEl.focus(); } });
      this.box.classList.remove('rn-loading'); this.boxIn();
      this.fitNote();
      const at = this.scrollFrac == null ? 0 : text.lastIndexOf('\n', Math.round(this.scrollFrac * text.length)) + 1;
      area.focus({ preventScroll: true }); area.setSelectionRange(at, at);
      this.keepPlace();
    } catch (e) { this.note(`ERROR opening ${f.path} to edit: ${e && e.message ? e.message : e}`); }
  }
  async flushEdit() {
    const E = this.edit; clearTimeout(this.editT);
    if (!E || !E.dirty) return;
    const f = this.app.vault.getAbstractFileByPath(E.path); if (!f) return;
    let how = '', mine = '';
    const step = (cur) => {
      mine = E.area.value; E.dirty = false;
      if (cur === E.base || cur === mine) { E.base = mine; return mine; }
      const m = this.mergeEdit(E.base, mine, cur), a = E.area, live = this.edit === E;
      const s0 = a.selectionStart || 0, s1 = a.selectionEnd || 0, top = a.scrollTop;
      if (!m) { how = 'lost'; E.base = cur; if (live) { a.value = cur; E.draw(); a.setSelectionRange(Math.min(s0, cur.length), Math.min(s1, cur.length)); a.scrollTop = top; } return cur; }
      how = 'merged'; E.base = m.text;
      if (live) { const mv = (p) => p >= m.end ? p + m.delta : Math.min(p, m.at); a.value = m.text; E.draw(); a.setSelectionRange(mv(s0), mv(s1)); a.scrollTop = top; }
      return m.text;
    };
    try {
      const V = this.app.vault;
      if (typeof V.process === 'function') await V.process(f, step);
      else { const cur = await V.read(f), out = step(cur); if (out !== cur) await V.modify(f, out); }
      if (how === 'merged') this.toast('changed elsewhere · merged with yours');
      if (how === 'lost') {
        let kept = false; try { await navigator.clipboard.writeText(mine); kept = true; } catch {   }
        this.note(`edit of ${E.path} not saved: the same part changed elsewhere${kept ? ' (your text is on the clipboard)' : ''}`);
        this.toast(kept ? 'changed elsewhere · not saved · your text is on the clipboard' : 'changed elsewhere · not saved', 4000);
      }
    } catch (e) { E.dirty = true; this.note(`ERROR saving ${E.path}: ${e && e.message ? e.message : e}`); this.toast('could not save'); }
  }
  mergeEdit(base, mine, theirs) {
    const span = (x) => { const n = Math.min(base.length, x.length); let p = 0; while (p < n && base.charCodeAt(p) === x.charCodeAt(p)) p++; let s = 0; while (s < n - p && base.charCodeAt(base.length - 1 - s) === x.charCodeAt(x.length - 1 - s)) s++; return { a: p, b: base.length - s, r: x.slice(p, x.length - s) }; };
    const A = span(mine), B = span(theirs), delta = B.r.length - (B.b - B.a);
    if (A.b <= B.a && A.a < B.a) { const sh = A.r.length - (A.b - A.a); return { text: base.slice(0, A.a) + A.r + base.slice(A.b, B.a) + B.r + base.slice(B.b), at: B.a + sh, end: B.b + sh, delta }; }
    if (B.b <= A.a && B.a < A.a) return { text: base.slice(0, B.a) + B.r + base.slice(B.b, A.a) + A.r + base.slice(A.b), at: B.a, end: B.b, delta };
    return null;
  }
  async editChanged(f) {
    const E = this.edit; if (!E || E.path !== f.path) return;
    const cur = await this.app.vault.read(f);
    if (cur === E.base || E.dirty || this.edit !== E) return;
    const a = E.area, s0 = a.selectionStart, s1 = a.selectionEnd, top = a.scrollTop;
    E.base = cur; a.value = cur; E.draw(); a.setSelectionRange(Math.min(s0, cur.length), Math.min(s1, cur.length)); a.scrollTop = top;
  }
  quality(ms, t) {
    const gap = this.qLast ? t - this.qLast : 16.7; this.qLast = t;
    if (gap > 250 || this.intro) return;
    if (settingOf(this.plugin.settings, 'quality') !== 'balanced') return;
    const f = this.ftimes;
    if ((this.paceK || 1) > 1) { f.length = 0; return; }
    f.push(gap);
    if (f.length < 120) return;
    const avg = f.reduce((a, b) => a + b, 0) / f.length; f.length = 0;
    if (avg > 23 && this.dpr > this.scaleMin + 0.01) {
      this.scale = this.scaleMin; if (this.resize()) this.redraw();
      const qd = this.qDrop; this.qDrop = { at: performance.now(), n: qd ? qd.n + 1 : 1 };
      this.note(`frames slow (${avg.toFixed(1)} ms, drawing ${ms.toFixed(1)} ms): now drawn at ${this.dpr.toFixed(2)}×`);
    }
  }
  boxRoom() {
    const left = this.boxBase() + this.pinSpan();
    return { left, maxW: Math.max(200, this.W - left - 16), maxH: Math.max(120, this.H - 54 - 64) };
  }
  boxBase() { return this.W < 980 ? 16 : this.hasCards && !this.tuckIs ? 32 + (this.panelW || 220) : 54; }
  pinSpan() { return this.pinPath ? (this.pinW || 0) + PIN_GAP : 0; }
  twoRoom() { return this.W >= 980 && Math.round(BOX_EDGE2 * this.W) - this.boxBase() >= 2 * BOX_MIN_W + PIN_GAP; }
  twoOn() { return !!settingOf(this.plugin.settings, 'twoNotes') && this.twoRoom(); }
  edgeAt() { return Math.round((this.pinPath ? BOX_EDGE2 : BOX_EDGE) * this.W); }
  pinNote() {
    const B = this.box, b = this.boxBody, path = this.shown;
    if (!this.twoOn() || !path || path === GRAVE || this.editing || !B.classList.contains('open') || this.boxDrawn !== path) return false;
    this.dropPin(true);
    const P = this.pin = document.createElement('div'); P.className = 'rn-box rn-pin';
    this.uiEl.appendChild(P);
    const bar = document.createElement('div'); bar.className = 'rn-box-bar'; P.appendChild(bar);
    const title = bar.appendChild(document.createElement('div')); title.className = 'rn-box-title'; title.textContent = path.split('/').pop().replace(/\.md$/, '');
    const dir = bar.appendChild(document.createElement('div')); dir.className = 'rn-box-path'; dir.textContent = path.includes('/') ? path.slice(0, path.lastIndexOf('/')) : this.app.vault.getName();
    const btn = (label, tip, fn) => { const x = bar.appendChild(document.createElement('button')); x.className = 'rn-btn'; x.textContent = label; x.title = tip; x.onclick = fn; return x; };
    btn('⇄', 'Swap with the note in the main box', () => { const p = this.pinPath; return p ? this.showNote(p, false) : undefined; });
    btn('✕', 'Let this one go', () => this.dropPin());
    const body = document.createElement('div'); body.className = 'rn-box-body markdown-rendered'; P.appendChild(body);
    body.addEventListener('click', (e) => this.boxClick(e, this.pinPath, true));
    this.pinPath = path; this.pinW0 = B.offsetWidth; this.pinH0 = B.offsetHeight; this.pinBody = body;
    P.style.left = `${B.offsetLeft}px`;
    while (b.firstChild) body.appendChild(b.firstChild);
    body.scrollTop = b.scrollTop; body.rnTall = b.rnTall;
    this.pinComp = this.boxComp; this.boxComp = null; this.boxSlots = []; this.boxDrawn = null; b.rnTall = false;
    this.fitPin(); this.fitBox();
    return true;
  }
  fitPin() {
    const P = this.pin; if (!P || !this.pinPath) return;
    if (!this.twoRoom()) return this.dropPin();
    const base = this.boxBase(), span = Math.round(BOX_EDGE2 * this.W) - base, R = Math.max(120, this.H - 54 - 64);
    this.pinW = Math.round(Math.max(BOX_MIN_W, Math.min(this.pinW0 || 520, (span - PIN_GAP) / 2)));
    P.style.left = `${base}px`; P.style.width = `${this.pinW}px`; P.style.height = `${Math.round(Math.min(R, Math.max(120, this.pinH0 || 300)))}px`;
  }
  dropPin(now) {
    const P = this.pin; if (!P) return;
    this.pin = null; this.pinPath = null; this.pinBody = null; this.pinW = 0;
    if (this.pinComp) { this.removeChild(this.pinComp); this.pinComp = null; }
    if (now) P.remove(); else { P.classList.add('rn-pin-out'); setTimeout(() => P.remove(), 240); }
    if (this.box && this.box.classList.contains('open')) this.fitBox();
  }
  fitNote(again) {
    const B = this.box, b = this.boxBody, key = this.shown;
    if (!B.classList.contains('open') || (this.fitFor === key && !again)) return;
    if (again && this.fitFor === key && this.fitSig && this.fitSig === `${b.scrollWidth}x${b.scrollHeight}x${b.clientWidth}`) return;
    this.fitFor = key;
    const from = performance.now() - (this.boxInAt || 0) > 40 ? { w: B.offsetWidth, h: B.offsetHeight } : null;
    B.classList.remove('rn-glide');
    B.classList.add('rn-measure-w');
    const px = (el) => Math.ceil(el.getBoundingClientRect().width);
    let wide = 0; for (const el of b.querySelectorAll('table, pre')) wide = Math.max(wide, px(el) + 43);
    const nat = px(b) + 3;
    B.classList.remove('rn-measure-w');
    const R = this.boxRoom(), maxW = this.W >= 980 ? Math.min(R.maxW, Math.max(BOX_MIN_W, this.edgeAt() - R.left)) : R.maxW;
    const w = Math.min(maxW, Math.max(BOX_MIN_W, Math.min(nat, 520), wide));
    B.style.width = `${w}px`;
    let h = 1e5;
    if (!b.rnTall) {
      const h0 = B.style.height;
      B.style.removeProperty('height'); B.classList.add('rn-measure-h');
      h = this.boxBar.offsetHeight + b.scrollHeight + 2;
      B.classList.remove('rn-measure-h'); B.style.height = h0;
    }
    this.boxFit = { w, h };
    this.fitBox();
    const bar = b.offsetWidth - b.clientWidth;
    if (bar > 0) { this.boxFit.w = Math.min(maxW, w + bar); this.fitBox(); }
    this.fitSig = `${b.scrollWidth}x${b.scrollHeight}x${b.clientWidth}`;
    if (from && from.w && (Math.abs(from.w - B.offsetWidth) > 2 || Math.abs(from.h - B.offsetHeight) > 2)) {
      const w1 = B.style.width, h1 = B.style.height;
      B.style.width = `${from.w}px`; B.style.height = `${from.h}px`; void B.offsetWidth;
      B.classList.add('rn-glide'); B.style.width = w1; B.style.height = h1;
      clearTimeout(this.glideT); this.glideT = setTimeout(() => B.classList.remove('rn-glide'), 340);
    }
    clearTimeout(this.fitT);
    if (!again && !b.rnTall) this.fitT = setTimeout(() => { if (this.fitFor === key && !this.boxDrag) this.fitNote(true); }, 500);
  }
  fitBox() {
    if (!this.box.classList.contains('open')) return;
    if (this.pinPath) this.fitPin();
    const R = this.boxRoom(), d = this.boxDrag, want = d || this.boxFit || { w: Math.min(760, R.maxW), h: Math.round(this.H * 0.36) };
    const x = d && d.left != null ? Math.max(this.pinPath ? R.left : 16, Math.min(d.left, this.W - 16 - 200)) : null;
    if (x == null && !this.pinPath) this.box.style.removeProperty('left'); else this.box.style.left = `${x == null ? R.left : x}px`;
    this.box.style.width = `${Math.round(Math.min(x == null ? R.maxW : this.W - x - 16, Math.max(BOX_MIN_W, want.w)))}px`;
    this.box.style.height = `${Math.round(Math.min(R.maxH, Math.max(120, want.h)))}px`;
  }
  grip(handle, dx, dy) {
    handle.addEventListener('mousedown', (e) => {
      e.preventDefault(); e.stopPropagation();
      const B = this.box, s = { x: e.clientX, y: e.clientY, w: B.offsetWidth, h: B.offsetHeight, left: B.offsetLeft, l0: this.boxDrag ? this.boxDrag.left : null };
      B.classList.add('resizing');
      const move = (ev) => {
        const mx = ev.clientX - s.x, my = dy ? ev.clientY - s.y : 0;
        if (dx < 0) { const l = Math.max(this.pinPath ? this.boxRoom().left : 16, Math.min(s.left + mx, s.left + s.w - BOX_MIN_W)); this.boxDrag = { w: s.w + s.left - l, h: s.h, left: l }; }
        else this.boxDrag = { w: s.w + (dx ? mx : 0), h: s.h + my, left: s.l0 };
        this.fitBox();
      };
      const up = () => {
        window.removeEventListener('mousemove', move); window.removeEventListener('mouseup', up); B.classList.remove('resizing');
        if (this.boxDrag) this.boxDrag = { w: B.offsetWidth, h: B.offsetHeight, left: this.boxDrag.left };
      };
      window.addEventListener('mousemove', move); window.addEventListener('mouseup', up);
    });
  }

  toggleFocus(i, still) {
    const was = this.focus !== null && this.focusStill;
    this.focus = this.focus === i ? null : i;
    if (still || (was && this.focus === null)) { this.focusStill = this.focus !== null; return; }
    this.focusStill = false; this.zoomBack = null; this.keepIn = null;
    const ring = this.focus !== null && this.rings[this.focus];
    this.zoomTo = ring ? Math.max(1, Math.min(2.4, (this.rmax * 0.95) / (ring.radius + (ring.rout || ring.spread * (REACH + 0.1)) + 30))) : 1;
  }

  input(el) {
    const c = this.canvas; let down = null;
    const at = (e) => { const r = c.getBoundingClientRect(); return { x: e.clientX - r.left, y: e.clientY - r.top }; };
    const labelAt = (p) => this.labelHits.find((h) => p.x >= h.x - 4 && p.x <= h.x + h.w + 4 && p.y >= h.y - 4 && p.y <= h.y + h.h + 4);
    c.addEventListener('mousedown', (e) => {
      this.endIntro();
      this.aim = null;
      down = { x: e.clientX, y: e.clientY, yaw: this.yaw, pitch: this.pitch, moved: 0, hover: this.hover }; this.fly = null; c.classList.add('dragging');
      const p = at(e), onGlobe = this.onGlobe(p);
      this.press = !labelAt(p) && !this.pickMoon(p.x, p.y) && !this.pickStar(p.x, p.y) && !this.pick(p.x, p.y) && !onGlobe ? { x: p.x, y: p.y, t0: performance.now() } : null;
    });
    window.addEventListener('mouseup', this.up = (e) => {
      if (!down) return;
      c.classList.remove('dragging');
      const placed = this.press && this.press.done; this.press = null;
      if (down.moved < 5 && !placed && !this.look && !this.lapse) {
        let ringHit = null;
        const p = at(e), label = labelAt(p), moon = !label && this.pickMoon(p.x, p.y), star = !label && !moon && this.pickStar(p.x, p.y);
        const lockedHit = down.hover && down.hover.v >= 0.4 && Math.hypot(down.hover.px - p.x, down.hover.py - p.y) < 34 ? down.hover : null;
        const hit = !label && !moon && !star && (lockedHit || this.pick(p.x, p.y));
        const hole = !moon && !star && !hit && this.holes.find((h) => h.core && Math.hypot(p.x - h.x, p.y - h.y) < Math.max(14, h.rs * 2.2));
        if (hole) this.showGraveyard();
        else if (label) this.labelClick(label.i);
        else if (moon) this.copy(moon);
        else if (star) { this.spawnClickRipple(star.px, star.py, star.color, 1.8); this.drill({ kind: 'folder', name: star.name, prefix: star.prefix, tagp: '' }); }
        else if (hit) {
          if (e.shiftKey) {
            const fromP = this.pathAnchor ? this.pathAnchor.path : (this.shown && this.shown !== hit.path ? this.shown : null);
            if (!fromP || fromP === hit.path) {
              this.pathAnchor = hit; this.tracedPath = null; this.tracedSet = null;
              this.spawnClickRipple(hit.px, hit.py, '#7be3ff', 1.2);
              this.toast(`PATH START · ${hit.name.toUpperCase()} · SHIFT+CLICK TARGET`, 2600);
            } else {
              this.tracePath(fromP, hit.path);
              this.pathAnchor = null;
            }
          } else {
            this.spawnClickRipple(hit.px, hit.py, hit.color, 1.0); this.showNote(hit.path, !!settingOf(this.plugin.settings, 'flyToNotes'), 'click');
          }
        }
        else if (this.onGlobe(p) && this.hub) { this.spawnClickRipple(p.x, p.y, C.sand, 1.3); this.showNote(this.hub, false); }
        else if ((ringHit = this.pickRing(p.x, p.y)) !== null) this.ringClick(ringHit);
        else if (this.focus !== null) this.toggleFocus(this.focus);
      }
      down = null;
    });
    this.register(() => window.removeEventListener('mouseup', this.up));
    c.addEventListener('mousemove', (e) => {
      if (this.tour) return;
      this.mouse = at(e);
      if (down && e.buttons === 0) { down = null; c.classList.remove('dragging'); }
      if (down) { down.moved = Math.max(down.moved, Math.hypot(e.clientX - down.x, e.clientY - down.y)); this.aim = { yaw: down.yaw + (e.clientX - down.x) * 0.006, pitch: Math.max(-1.35, Math.min(1.35, down.pitch + (e.clientY - down.y) * 0.006)) }; if (down.moved > 5) { this.keepIn = null; this.cgRelease(); } }
      if (this.press && !this.press.done && down && down.moved > 5) this.press = null;
      this.lastMove = performance.now(); this.overLabel = !!labelAt(this.mouse);
      this.overHole = !this.hover && !this.hoverMoon && !this.hoverStar && this.holes.some((h) => h.core && Math.hypot(this.mouse.x - h.x, this.mouse.y - h.y) < Math.max(14, h.rs * 2.2));
      c.classList.toggle('pointing', !down && !this.look && !this.lapse && !!(this.overLabel || this.hover || this.hoverMoon || this.hoverStar || this.overHole));
    });
    c.addEventListener('mouseleave', () => { this.mouse = { x: -1, y: -1 }; this.overLabel = false; });
    c.addEventListener('wheel', (e) => {
      e.preventDefault(); const cut = !!this.intro; this.endIntro();
      const rel = this.cgRelease();
      const soft = this.xit && this.xit.soft ? this.xit : null, z = rel ? rel.z : soft ? (this.zoomTo !== null ? this.zoomTo : soft.z) : !cut && this.zoomTo !== null ? this.zoomTo : this.zoom;
      this.zoomBack = null; this.keepIn = null;
      this.zoomTo =Math.max(Math.min(this.zoomMin || ZOOM_MIN, z), Math.min(this.zoomMax || 3.2, z * Math.exp(-e.deltaY * 0.0012)));
    }, { passive: false });
    c.addEventListener('dblclick', () => { this.cgRelease(); this.aim ={ yaw: shortTurn(this.yaw, 0.7), pitch: REST_PITCH }; this.zoomTo = this.zoomLand || this.zoomMin || INTRO_ZOOM; this.fly = null; this.focus = null; this.zoomBack = null; this.keepIn = null; });
    c.addEventListener('contextmenu', (e) => {
      if (this.look || this.lapse) return;
      const p = at(e), hit = this.pick(p.x, p.y);
      if (!hit || !hit.path) return;
      e.preventDefault(); e.stopPropagation();
      const menu = new Menu();
      const pinned = this.isPinned(hit.path);
      menu.addItem((it) => it.setTitle('Open in new tab').setIcon('external-link').onClick(() => this.openNote(hit.path)));
      menu.addItem((it) => it.setTitle(pinned ? 'Unpin favourite star' : 'Pin as favourite star').setIcon('star').onClick(() => this.togglePinNote(hit.path)));
      menu.addItem((it) => it.setTitle(`Copy wikilink [[${hit.name}]]`).setIcon('link').onClick(() => this.copyText(`[[${hit.name}]]`, `copied [[${hit.name}]]`)));
      menu.addItem((it) => it.setTitle('Create linked note…').setIcon('file-plus').onClick(() => this.createLinkedNote(hit.path, hit.name)));
      menu.addItem((it) => it.setTitle('Trace shortest path from here').setIcon('git-branch').onClick(() => {
        this.pathAnchor = hit; this.tracedPath = null; this.tracedSet = null;
        this.spawnClickRipple(hit.px, hit.py, '#7be3ff', 1.2);
        this.toast(`PATH START · ${hit.name.toUpperCase()} · SHIFT+CLICK TARGET`, 2600);
      }));
      menu.addSeparator();
      menu.addItem((it) => it.setTitle('Move note to trash').setIcon('trash').onClick(async () => {
        const f = this.app.vault.getAbstractFileByPath(hit.path);
        if (!f) return;
        try {
          await this.app.vault.trash(f, true);
          if (this.shown === hit.path) this.closeNote();
          this.toast(`moved ${hit.name} to trash`);
        } catch { this.toast('could not delete note'); }
      }));
      menu.showAtMouseEvent(e);
    });
    this.q.addEventListener('input', () => { this.query = this.q.value.trim().toLowerCase(); this.qx.classList.toggle('rn-hidden', !this.q.value); this.suggSoon(); });
    this.q.addEventListener('keydown', (e) => {
      if ((e.key === 'ArrowDown' || e.key === 'ArrowUp') && this.suggMove(e.key === 'ArrowDown' ? 1 : -1)) { e.preventDefault(); e.stopPropagation(); return; }
      if (e.key === 'Enter' && !this.suggOpen()) { const p = this.findNote(this.query); if (p) this.suggHide(); this.goToNote(p); }
      if (e.key === 'Escape') { e.stopPropagation(); this.q.value = ''; this.query = ''; this.qx.classList.add('rn-hidden'); this.suggHide(); this.q.blur(); el.focus(); }
    });
    this.q.addEventListener('focus', () => this.suggSoon());
    this.q.addEventListener('blur', () => this.suggHide());
    el.addEventListener('mousemove', () => { if (this.look && !this.tour) this.stir(); });
    el.addEventListener('pointerdown', (e) => {
      if (!this.helpEl) return;
      for (let n = e.target; n; n = n.parentNode) if (n === this.helpEl || n === this.helpBtn) return;
      this.closeHelp(false);
    }, true);
    const awake = (e) => {
      this.idleAt = performance.now();
      if (e.target && el.contains(e.target)) this.stirAt = this.idleAt;
      if (!this.tour) return;
      if (e.type === 'mousemove') { this.tourMouse(); return; }
      this.endTour();
      if (e.type === 'wheel' || e.type === 'mousedown' || (e.type === 'keydown' && !e.ctrlKey && !e.metaKey && !e.altKey)) { e.stopPropagation(); e.preventDefault(); }
    };
    for (const type of ['mousemove', 'mousedown', 'wheel', 'keydown', 'touchstart']) {
      document.addEventListener(type, awake, { capture: true, passive: false });
      this.register(() => document.removeEventListener(type, awake, { capture: true }));
    }
    el.addEventListener('keydown', (e) => {
      const typing = document.activeElement && /^(INPUT|TEXTAREA)$/.test(document.activeElement.tagName);
      const plain = !typing && !e.ctrlKey && !e.metaKey && !e.altKey;
      if (this.welcomeEl && !typing && !this.look) {
        const k = e.key === 'Escape' ? () => this.closeWelcome() : e.key === 'Enter' || e.key === 'ArrowRight' ? () => this.welcomeNext() : e.key === 'ArrowLeft' ? () => this.welcomeStep(this.welAt - 1) : null;
        if (k) { e.preventDefault(); k(); return; }
      }
      if (e.key === '?' && plain && !this.look) { e.preventDefault(); this.toggleHelp(); return; }
      if ((e.key === 'o' || e.key === 'O') && plain) { e.preventDefault(); this.setLook(!this.look); }
      if ((e.key === 't' || e.key === 'T') && plain) { e.preventDefault(); this.toggleLapse(); }
      if ((e.key === 'a' || e.key === 'A') && plain) { e.preventDefault(); this.startTour(); }
      if ((e.key === 'g' || e.key === 'G') && plain && !this.look) { e.preventDefault(); this.cycleGrouping(); }
      if (e.key === 'Enter' && !typing && this.focus !== null && !this.look) { e.preventDefault(); this.labelClick(this.focus); }
      if (e.key === 'Backspace' && plain && !this.look && this.scopes.length > 1) { e.preventDefault(); this.scopeUp(); }
      const key = plain && !this.look && e.key.length === 1 && this.plugin.hub.keys.get(e.key.toLowerCase());
      if (key) { e.preventDefault(); try { key.fn(this); } catch (err) { this.fail(`the ${e.key} key`, err); } }
      if (e.key === '/' && !typing && !this.look) { e.preventDefault(); this.q.focus(); }
      if (e.key === 'Escape' && document.activeElement !== this.q) {
        if (this.helpEl) { e.preventDefault(); this.closeHelp(); }
        else if (this.vmEl) { e.preventDefault(); this.closeVaultMgr(); }
        else if (this.gear) { e.preventDefault(); this.closeGear(); }
        else if (this.tracedPath || this.pathAnchor) { e.preventDefault(); this.tracedPath = null; this.tracedSet = null; this.pathAnchor = null; this.toast('path cleared'); }
        else if (this.lapse) { e.preventDefault(); this.lapse = null; }
        else if (this.look) { e.preventDefault(); this.setLook(false); }
        else if (this.shown) { e.preventDefault(); this.closeNote(); el.focus(); }
        else if (this.focus !== null) { e.preventDefault(); this.toggleFocus(this.focus); }
        else if (this.scopes.length > 1) { e.preventDefault(); this.scopeUp(); }
      }
    });
  }
  labelClick(i) {
    const ring = this.rings[i];
    if (this.focus === i && ring && ring.child && (ring.count || 0) >= 2) this.drill(ring.child);
    else this.ringClick(i);
  }
  ringClick(i) { this.toggleFocus(i, true); }

  pickStar(mx, my) {
    if (!this.starSystems || !this.starSystems.length) return null;
    let best = null, bd = Infinity;
    for (const sys of this.starSystems) {
      if (sys.ps <= 0) continue;
      const d = Math.hypot(sys.px - mx, sys.py - my), hitR = sys.hitR || Math.max(15, sys.sr * 1.35);
      if (d < hitR && d < bd) { bd = d; best = sys; }
    }
    return best;
  }
  pick(mx, my) {
    let best = null, bd = PICK_D2 * Math.max(1, this.planetScale()) ** 2;
    for (const n of this.nodes) {
      if (n.path === this.hub || (n.v ?? 1) < 0.4) continue;
      let x = n.px, y = n.py;
      if (x === undefined || x < -9e3) { const p = this.project(n); x = p.x; y = p.y; }
      const d = ((x - mx) ** 2 + (y - my) ** 2) * (n.pl === false ? 4 : 1);
      if (d < bd) { bd = d; best = n; }
    }
    return best;
  }
  pickRing(mx, my) {
    const R = this.ringXY; let best = null, bd = 64;
    if (!R) return null;
    for (let i = 1; i < R.length; i++) {
      const B = R[i]; if (!B) continue;
      for (let a = 1; a <= 120; a++) {
        const x0 = B[2 * a - 2], y0 = B[2 * a - 1], dx = B[2 * a] - x0, dy = B[2 * a + 1] - y0, l = dx * dx + dy * dy;
        const t = l > 0 ? Math.max(0, Math.min(1, ((mx - x0) * dx + (my - y0) * dy) / l)) : 0, ex = x0 + t * dx - mx, ey = y0 + t * dy - my, d = ex * ex + ey * ey;
        if (d < bd) { bd = d; best = i; }
      }
    }
    return best;
  }
  onGlobe(p) {
    const ge = this.gEnd, free = this.fr && ge && ge.px !== undefined;
    return !!this.globePx && Math.hypot(p.x - (free ? ge.px : this.cx), p.y - (free ? ge.py : this.cy)) < this.globePx;
  }
  pickMoon(mx, my) {
    let best = null, bd = 11;
    if (this.lapse) return null;
    for (const m of this.moons) { const d = Math.hypot(m.sx - mx, m.sy - my); if (d < bd) { bd = d; best = m; } }
    return best;
  }

  resize() {
    const el = this.contentEl, W0 = this.W, H0 = this.H;
    this.W = Math.max(1, el.clientWidth); this.H = Math.max(1, el.clientHeight);
    if (this.W !== W0 || this.H !== H0) this.sizeAt = performance.now();
    const dev = window.devicePixelRatio || 1;
    this.scaleMin = Math.max(1, dev);
    const Q = settingOf(this.plugin.settings, 'quality');
    this.dpr = Q === 'high' ? Math.max(2, dev) : Q === 'low' ? Math.min(this.scaleMin, 1.5) : Math.max(this.scaleMin, this.scale || Math.max(2, dev));
    const cw = Math.round(this.W * this.dpr), ch = Math.round(this.H * this.dpr), fresh = this.canvas.width !== cw || this.canvas.height !== ch;
    if (fresh) { this.canvas.width = cw; this.canvas.height = ch; }
    this.contentEl.toggleClass('narrow', this.W < 980);
    if (this.box) this.fitBox();
    return fresh;
  }
  redraw() {
    const el = this.contentEl;
    if (!this.lastT || document.hidden || !el.isConnected || el.clientWidth < 2 || el.clientHeight < 2) return;
    try { this.frame(this.lastT); } catch {   }
  }
  steady() { return performance.now() - (this.sizeAt || 0) > SIZE_HOLD; }

  project(p) {
    const fr = this.fr;
    if (fr) {
      const q = rotX(rotY({ x: p.x - fr.ex, y: p.y - fr.ey, z: p.z - fr.ez }, this.yaw), this.pitch), dz = q.z;
      if (dz < fr.nz) return { x: -1e5, y: -1e5, s: 0, near: 0, ok: false };
      const s = fr.f / dz;
      let x = this.cx + (q.x * fr.cr - q.y * fr.sr) * s, y = this.cy + (q.x * fr.sr + q.y * fr.cr) * s;
      if (this.waves && this.waves.length) { const o = this.waveAt(x, y); x += o.x; y += o.y; }
      return { x, y, s, near: Math.max(0, Math.min(1, 1 - (dz - fr.dref + this.rmax) / (2 * this.rmax))), ok: true };
    }
    const q = rotX(rotY(p, this.yaw), this.pitch), D = this.D || 3400;
    const s = (D / (D + q.z)) * this.k * this.zoom;
    let x = this.cx + q.x * s, y = this.cy + q.y * s;
    if (this.waves && this.waves.length) { const o = this.waveAt(x, y); x += o.x; y += o.y; }
    return { x, y, s, near: Math.max(0, Math.min(1, 1 - (q.z + this.rmax) / (2 * this.rmax))) };
  }
  waveAt(x, y) {
    const o = this.wo || (this.wo = { x: 0, y: 0 }), now = this.wnow || 0;
    o.x = 0; o.y = 0;
    for (const w of this.waves) {
      const dx = x - w.x, dy = y - w.y, d = Math.sqrt(dx * dx + dy * dy) || 1, off = d - w.r, amp = w.amp * (1 - 0.6 * Math.min(1, d / w.far));
      let m = 0;
      if (off > -170 && off < 110) m += amp * Math.exp(-(((off + 25) / 50) ** 2)) * Math.sin(off / 8 - now / 38);
      if (off < 0) { const tb = w.tab, f = -off / 2, i = f | 0; if (i < tb.length - 1) m += amp * (tb[i] + (tb[i + 1] - tb[i]) * (f - i)); }
      o.x += (dx / d) * m; o.y += (dy / d) * m;
    }
    return o;
  }
  swellTable(ph) {
    const T = this.swellTabs || (this.swellTabs = new Map());
    let tb = T.get(ph);
    if (!tb) {
      tb = new Float32Array(Math.ceil((SETTLE_MS * WAVE_SPEED) / 2) + 2);
      for (let i = 0; i < tb.length; i++) {
        const tau = (2 * i) / WAVE_SPEED;
        if (tau < SETTLE_MS) tb[i] = 0.9 * (1 - Math.exp(-tau / 500)) * Math.exp(-tau / 9000) * (1 + 0.15 * Math.sin((TAU * tau) / 5200 + ph)) * (1 - smooth01((tau - 0.6 * SETTLE_MS) / (0.4 * SETTLE_MS)));
      }
      if (T.size > 8) T.clear();
      T.set(ph, tb);
    }
    return tb;
  }
  introCam(t, dtMs) {
    const I = this.intro; if (!I) return 0;
    const Z0 = 16, BELOW = -0.87;
    if (!I.t0) {
      if (this.rdy) I.n = (I.n || 0) + 1;
      if (I.n === 2 && !I.neb) { I.neb = 1; for (const n of this.novas) this.nebulaSprite(n); }
      if (!this.rdy) { this.zoom = Z0; this.pitch = BELOW; return 1; }
      if (I.n < 4 || ((this.lastCost || 0) > 30 && I.n < 90) || (I.n < 150 && !this.backdropDone(I))) { this.zoom = Z0; this.pitch = BELOW; return 1; }
      I.t0 = t; I.e = 0;
    } else I.e = (I.e || 0) + dtMs;
    const e = I.e, ss = (a, b, v) => { const k = Math.max(0, Math.min(1, (v - a) / (b - a))); return k * k * k * (k * (k * 6 - 15) + 10); };
    const Z1 = this.zoomLand || this.zoomMin || INTRO_ZOOM;
    if (e >= INTRO_MS) { this.intro = null; this.pitch = REST_PITCH; this.zoom = Z1; this.welcomeSoon(); return 0; }
    const u = e / INTRO_MS, k = u * u * (6 - 8 * u + 3 * u * u), yd = 0.6 * k;
    I.w = ss(0.7, 0.98, u);
    this.zoom = Math.exp(Math.log(Z0) * (1 - k) + Math.log(Z1) * k);
    this.pitch = BELOW + (REST_PITCH - BELOW) * k;
    this.yaw += yd - (I.yd || 0); I.yd = yd;
    return 1 - ss(0, FADE_MS, e) ** 1.5;
  }
  opening() { return !!(this.intro && !this.intro.t0); }
  busy(t) {
    return !this.rdyDone || t - (this.stirAt || 0) < REST_AFTER_MS || !!(this.intro || this.boot || this.tour || this.xit || this.fly || this.aim || this.lapse || this.press)
      || this.zoomTo != null || this.rockets.length > 0 || this.flashes.length > 0 || this.meteors.length > 0;
  }
  drawReady(gap) {
    if (this.rdyDone) return true;
    const shown = !document.hidden && this.W > 2 && this.H > 2, ok = shown && this.app.workspace.layoutReady !== false && this.steady() && gap > 0 && gap < 50;
    this.rdyN = ok ? (this.rdyN || 0) + 1 : 0;
    if (shown) this.rdyV = (this.rdyV || 0) + 1;
    if (this.rdyN >= 8 || this.rdyV >= 240) { this.rdyDone = true; this.note(`ready to draw after ${this.rdyV} frames`); }
    return !!this.rdyDone;
  }
  backdropDone(I) {
    const B = this.bake, up = this.steady() && this.sky && !this.skyJob && (!B || !B.c || B.done) && this.vig && !this.vigJob && this.holeReady !== false;
    I.sn = up ? (I.sn || 0) + 1 : 0;
    return I.sn >= 3;
  }
  endIntro() {
    if (!this.intro) return;
    this.intro = null; this.zoomTo = this.zoomLand || this.zoomMin || INTRO_ZOOM;
    this.welcomeSoon();
    const s = (this.k || 0) * this.zoomTo;
    this.note(`landing ${this.W}x${this.H} k ${(this.k || 0).toFixed(4)} zoom ${this.zoomTo.toFixed(4)} zoomMin ${(this.zoomMin || 0).toFixed(4)} rmax ${Math.round((this.rmax || 0) * s)}px outerMax ${Math.round((this.outerMax || 0) * s)}px globe ${Math.round(GLOBE_R * (this.gk || 1) * s)}px spacing ${settingOf(this.plugin.settings, 'ringSpacing')} (${pctOf(settingOf(this.plugin.settings, 'ringSpacing'))}%) globeSize ${settingOf(this.plugin.settings, 'globeSize')}%`);
  }

  stepNodes(foc, WV, Cy, Sy, Cp, Sp, KZ, DD, RMX, ccx, ccy) {
    const fr = this.fr;
    const nodes = this.nodes, rings = this.rings, RC = this.rcs, RS = this.rss, hubNode = this.hubNode;
    const big = this.big, Q = this.quota, QF = Math.max(Q, PLANET_FOCUS), mxs = this.mouse.x, mys = this.mouse.y, inView = mxs >= 0;
    const ecc = Math.max(0, Math.min(0.65, (+settingOf(this.plugin.settings, 'keplerEcc') || 0) / 100));
    const bFac = ecc > 0.005 ? Math.sqrt(1 - ecc * ecc) : 1;
    const precessOn = ecc > 0.005 && !!settingOf(this.plugin.settings, 'apsidalPrecession');
    const wantDopp = settingOf(this.plugin.settings, 'highlightMode') === 'doppler';
    const tmNow = this.tmNow || 0;
    const PL = this.plist || (this.plist = []);
    PL.length = 0;
    let hover = null, hd = PICK_D2 * Math.max(1, this.planetScale()) ** 2;
    const L0 = this.morph ? this.morph.L0 : null, ME = this.morphE, TL = this.tmpL || (this.tmpL = { x: 0, y: 0, z: 0 });
    const prevHov = this.hover;
    for (let k = 0, M = nodes.length; k < M; k++) {
      const n = nodes[k];
      let l = n.l;
      if (L0 !== null && l) { const a = L0[3 * k]; if (a === a) { const b = L0[3 * k + 1], c = L0[3 * k + 2]; TL.x = a + (l.x - a) * ME; TL.y = b + (l.y - b) * ME; TL.z = c + (l.z - c) * ME; l = TL; } }
      if (l) {
        const ri = n.ring, ring = rings[ri];
        if (ring !== undefined && ring.w) {
          let x0, z0, vx0 = 0, vz0 = 0;
          if (ecc > 0.005 && !ring.sys) {
            const aR = Math.hypot(l.x, l.z), th0 = Math.atan2(l.z, l.x);
            const peri0 = ring.peri !== undefined ? ring.peri : (ring.peri = (ri * 1.37) % TAU);
            const peri = precessOn ? peri0 + (0.00018 * tmNow) / Math.max(0.28, ((ring.radius || aR) / 140) * (1 - ecc * ecc)) : peri0;
            const M_ = th0 - ring.w * tmNow + (ring.ph || 0) - peri;
            let E = M_ + ecc * Math.sin(M_);
            E -= (E - ecc * Math.sin(E) - M_) / (1 - ecc * Math.cos(E));
            E -= (E - ecc * Math.sin(E) - M_) / (1 - ecc * Math.cos(E));
            const cE = Math.cos(E), sE = Math.sin(E), ex = aR * (cE - ecc), ez = aR * bFac * sE;
            const cp_ = Math.cos(peri), sp_ = Math.sin(peri);
            x0 = ex * cp_ - ez * sp_; z0 = ex * sp_ + ez * cp_;
            if (wantDopp) {
              const dEdt = -ring.w / Math.max(0.2, 1 - ecc * cE);
              const vex = -aR * sE * dEdt, vez = aR * bFac * cE * dEdt;
              vx0 = vex * cp_ - vez * sp_; vz0 = vex * sp_ + vez * cp_;
            }
          } else {
            const c = RC[ri], s = RS[ri];
            x0 = l.x * c - l.z * s; z0 = l.x * s + l.z * c;
            if (wantDopp) { vx0 = z0 * ring.w; vz0 = -x0 * ring.w; }
          }
          const y1 = l.y * ring.ci - z0 * ring.si, z1 = l.y * ring.si + z0 * ring.ci;
          n.x = x0 * ring.ca + z1 * ring.sa; n.y = y1; n.z = -x0 * ring.sa + z1 * ring.ca;
          if (ring.sys) { n.x += ring.sys.cx; n.y += ring.sys.cy; n.z += ring.sys.cz; }
          if (wantDopp) {
            const vy1 = -vz0 * ring.si, vz1 = vz0 * ring.ci;
            const vwx = vx0 * ring.ca + vz1 * ring.sa, vwy = vy1, vwz = -vx0 * ring.sa + vz1 * ring.ca;
            const vMag = Math.hypot(vwx, vwy, vwz) || 1;
            const dzCam = vwy * Sp + (-vwx * Sy + vwz * Cy) * Cp;
            n.vr = Math.max(-1, Math.min(1, dzCam / vMag));
          }
        }
      }
      let s, px, py, nr;
      if (fr) {
        const xe = n.x - fr.ex, ye = n.y - fr.ey, ze = n.z - fr.ez, xa = xe * Cy + ze * Sy, za = -xe * Sy + ze * Cy, ya = ye * Cp - za * Sp, dz = ye * Sp + za * Cp;
        if (dz < fr.nz) { s = 0; px = -1e5; py = -1e5; nr = 0; }
        else { s = fr.f / dz; px = ccx + (xa * fr.cr - ya * fr.sr) * s; py = ccy + (xa * fr.sr + ya * fr.cr) * s; nr = 1 - (dz - fr.dref + RMX) / (2 * RMX); }
      } else {
        const x = n.x, y = n.y, z = n.z, x1 = x * Cy + z * Sy, z1 = -x * Sy + z * Cy, y2 = y * Cp - z1 * Sp, z2 = y * Sp + z1 * Cp;
        s = (DD / (DD + z2)) * KZ; px = ccx + x1 * s; py = ccy + y2 * s; nr = 1 - (z2 + RMX) / (2 * RMX);
      }
      if (WV && s) { const o = this.waveAt(px, py); px += o.x; py += o.y; }
      n.px = px; n.py = py; n.ps = s; n.pn = nr < 0 ? 0 : nr > 1 ? 1 : nr;
      const pl = !big || n.promo === 1 || n.rank < (n.ring === foc ? QF : Q);
      n.pl = pl;
      if (pl && n !== hubNode && n.v >= 0.02) PL.push(n);
      if (inView && n.v >= 0.4 && n !== hubNode) {
        const dx = px - mxs, dy = py - mys, d = (dx * dx + dy * dy) * (pl ? 1 : 4);
        if (d < hd) { hd = d; hover = n; }
      }
    }
    // Sticky aim lock: keep locking on previous hovered note while cursor stays near it
    if (inView && prevHov && prevHov !== hubNode && prevHov.v >= 0.4) {
      const pdx = prevHov.px - mxs, pdy = prevHov.py - mys, pd = pdx * pdx + pdy * pdy;
      const stickyMax = PICK_D2 * Math.max(1, this.planetScale()) ** 2 * 2.6;
      if (pd < stickyMax && (!hover || pd < hd * 1.9)) hover = prevHov;
    }
    return hover;
  }
  drawGravWaves(t, W, H, TH, pj) {
    const ctx = this.ctx, thin = (w) => Math.max(w, 1 / (this.dpr || 1));
    const maxR = Math.max(this.rmax || 420, 360) * 1.38;
    const colA = TH.ink ? C.text : '#7be3ff', colB = TH.ink ? C.text : (TH.acc || '#b588ff');
    const NW = 4;
    ctx.save();
    ctx.globalCompositeOperation = TH.ink ? 'source-over' : 'lighter';
    for (let k = 0; k < NW; k++) {
      const ph = (t * 0.00018 + k / NW) % 1;
      const rad = 28 + ph * maxR;
      const env = Math.sin(ph * Math.PI) * (1 - ph * 0.45);
      if (env <= 0.01) continue;
      // Quadrupole h+ and h× alternating strain amplitude
      const strain = 0.14 * Math.sin(t * 0.0024 - k * 1.57);
      const rot = (k % 2) * (Math.PI * 0.25);
      ctx.strokeStyle = rgba(k % 2 === 0 ? colA : colB, 0.28 * env);
      ctx.lineWidth = thin(1.15 * (1 - ph * 0.5));
      ctx.beginPath();
      const SEGS = 84;
      for (let s = 0; s <= SEGS; s++) {
        const th = (s / SEGS) * TAU;
        const r = rad * (1 + strain * Math.cos(2 * (th - rot)));
        const yRip = Math.sin(2 * (th - rot)) * 10 * env;
        const p = pj(Math.cos(th) * r, yRip, Math.sin(th) * r);
        if (s) ctx.lineTo(p.x, p.y); else ctx.moveTo(p.x, p.y);
      }
      ctx.stroke();
    }
    ctx.restore();
  }
  drawRocheTidal(t, W, H, GR, TH, pj) {
    const ctx = this.ctx, thin = (w) => Math.max(w, 1 / (this.dpr || 1)), mono = this.mono();
    const rocheR = Math.max(GR * 3.15, 76), ehR = Math.max(GR * 0.95, 16);
    const colWarn = TH.ink ? C.text : '#ff7b54', colHot = TH.ink ? C.text : '#ffe6a8';
    ctx.save();
    ctx.globalCompositeOperation = TH.ink ? 'source-over' : 'lighter';
    // 1. Roche Limit dashed boundary circle
    ctx.strokeStyle = rgba(colWarn, 0.36);
    ctx.lineWidth = thin(0.95);
    ctx.setLineDash([4, 5]);
    ctx.beginPath();
    for (let s = 0; s <= 72; s++) {
      const th = (s / 72) * TAU, p = pj(Math.cos(th) * rocheR, 0, Math.sin(th) * rocheR);
      if (s) ctx.lineTo(p.x, p.y); else ctx.moveTo(p.x, p.y);
    }
    ctx.stroke();
    ctx.setLineDash([]);
    if (!this.look && !this.fr) {
      const pl = pj(rocheR, 0, 0);
      if (pl.s > 0 && pl.x > 20 && pl.x < W - 70 && pl.y > 20 && pl.y < H - 20) {
        ctx.font = `8.5px ${mono}`;
        ctx.fillStyle = rgba(colWarn, 0.58);
        ctx.fillText('ROCHE LIMIT', pl.x + 5, pl.y - 3);
      }
    }
    // 2. Twin Spaghettification / Tidal Disruption plasma streams spiralling inward
    const spin = t * 0.00065;
    for (let arm = 0; arm < 2; arm++) {
      const a0 = arm * Math.PI + spin;
      const SEGS = 34;
      for (let s = 0; s < SEGS; s++) {
        const u0 = s / SEGS, u1 = (s + 1) / SEGS;
        const r0 = rocheR * (1.12 - u0 * 0.85), r1 = rocheR * (1.12 - u1 * 0.85);
        if (r1 < ehR) break;
        const th0 = a0 + u0 * 2.85, th1 = a0 + u1 * 2.85;
        const y0 = Math.sin(u0 * Math.PI) * (arm === 0 ? 7 : -7), y1 = Math.sin(u1 * Math.PI) * (arm === 0 ? 7 : -7);
        const p0 = pj(Math.cos(th0) * r0, y0, Math.sin(th0) * r0);
        const p1 = pj(Math.cos(th1) * r1, y1, Math.sin(th1) * r1);
        const env = Math.sin(u0 * Math.PI);
        ctx.strokeStyle = rgba(u0 > 0.55 ? colHot : colWarn, 0.52 * env);
        ctx.lineWidth = Math.max(0.8, (1.2 + 2.2 * (1 - u0)) * Math.min(1.4, p0.s * 1.4));
        ctx.beginPath(); ctx.moveTo(p0.x, p0.y); ctx.lineTo(p1.x, p1.y); ctx.stroke();
      }
      // Stretched tidal debris knots flowing down the stream
      for (let k = 0; k < 6; k++) {
        const u = (t * 0.00042 + k / 6 + arm * 0.37) % 1;
        const r = rocheR * (1.1 - u * 0.82);
        if (r < ehR) continue;
        const th = a0 + u * 2.85, y = Math.sin(u * Math.PI) * (arm === 0 ? 7 : -7);
        const p = pj(Math.cos(th) * r, y, Math.sin(th) * r);
        ctx.fillStyle = rgba(u > 0.5 ? '#ffffff' : colHot, 0.8 * Math.sin(u * Math.PI));
        ctx.beginPath(); ctx.arc(p.x, p.y, 1.4 + (1 - u) * 0.8, 0, TAU); ctx.fill();
      }
    }
    ctx.restore();
  }
  drawDarkMatterHalo(t, W, H, TH, pj) {
    const ctx = this.ctx, thin = (w) => Math.max(w, 1 / (this.dpr || 1));
    const baseR = Math.max(this.rmax || 420, 360);
    const colDM = TH.ink ? C.text : '#6d62ff', colShear = TH.ink ? C.text : '#9e96ff';
    const g0 = pj(0, 0, 0);
    ctx.save();
    ctx.globalCompositeOperation = TH.ink ? 'source-over' : 'lighter';
    // 1. Soft NFW dark matter spherical density halo glow
    if (!TH.ink && g0.s > 0) {
      const hR = Math.min(Math.max(W, H) * 0.85, baseR * 1.45 * g0.s);
      if (hR > 20) {
        const g = ctx.createRadialGradient(g0.x, g0.y, hR * 0.15, g0.x, g0.y, hR);
        g.addColorStop(0, rgba(colDM, 0.065));
        g.addColorStop(0.55, rgba(colDM, 0.04));
        g.addColorStop(0.85, rgba('#4838cc', 0.025));
        g.addColorStop(1, rgba(colDM, 0));
        ctx.fillStyle = g;
        ctx.beginPath(); ctx.arc(g0.x, g0.y, hR, 0, TAU); ctx.fill();
      }
    }
    // 2. Three faint NFW triaxial halo shells
    const rot = t * 0.000045;
    const shells = [1.08, 1.32, 1.56];
    for (let si = 0; si < shells.length; si++) {
      const rr = baseR * shells[si], al = 0.085 - si * 0.022;
      ctx.strokeStyle = rgba(colDM, al);
      ctx.lineWidth = thin(0.75);
      ctx.setLineDash([2, 7]);
      for (let plane = 0; plane < 2; plane++) {
        const inc = plane === 0 ? 0.35 + si * 0.18 : -0.78 + si * 0.12;
        const cI = Math.cos(inc), sI = Math.sin(inc), asc = rot * (si + 1) + plane * 1.57, cA = Math.cos(asc), sA = Math.sin(asc);
        ctx.beginPath();
        for (let s = 0; s <= 60; s++) {
          const th = (s / 60) * TAU, x0 = Math.cos(th) * rr, z0 = Math.sin(th) * rr, y1 = -z0 * sI, z1 = z0 * cI;
          const p = pj(x0 * cA + z1 * sA, y1, -x0 * sA + z1 * cA);
          if (s) ctx.lineTo(p.x, p.y); else ctx.moveTo(p.x, p.y);
        }
        ctx.stroke();
      }
    }
    ctx.setLineDash([]);
    // 3. Weak Gravitational Lensing Shear Ticks (tangential sticks mapping dark matter mass)
    if (!this.dmTicks) {
      const R = rng(0x4d4d1);
      this.dmTicks = Array.from({ length: 48 }, () => {
        const u = R() * 2 - 1, ph = R() * TAU, s = Math.sqrt(1 - u * u);
        const radF = 1.05 + R() * 0.55;
        return { x: s * Math.cos(ph) * radF, y: u * 0.55 * radF, z: s * Math.sin(ph) * radF };
      });
    }
    ctx.strokeStyle = rgba(colShear, 0.26);
    ctx.lineWidth = thin(0.95);
    ctx.beginPath();
    for (const tk of this.dmTicks) {
      const p = pj(tk.x * baseR, tk.y * baseR, tk.z * baseR);
      if (p.s <= 0 || p.x < 8 || p.x > W - 8 || p.y < 8 || p.y > H - 8) continue;
      const dx = p.x - g0.x, dy = p.y - g0.y, d = Math.hypot(dx, dy) || 1;
      const tx = -dy / d, ty = dx / d, len = 5.5 + 3.5 * Math.max(0, p.near);
      ctx.moveTo(p.x - tx * len, p.y - ty * len);
      ctx.lineTo(p.x + tx * len, p.y + ty * len);
    }
    ctx.stroke();
    ctx.restore();
  }
  drawHawkingAndRays(t, W, H, GR, TH, pj) {
    const ctx = this.ctx, thin = (w) => Math.max(w, 1 / (this.dpr || 1));
    const ehR = Math.max(GR * 1.15, 18);
    ctx.save();
    ctx.globalCompositeOperation = TH.ink ? 'source-over' : 'lighter';
    // 1. Hawking Radiation virtual particle-antiparticle pairs popping at the event horizon
    const PAIRS = 14;
    for (let k = 0; k < PAIRS; k++) {
      const ph = (t * (0.00055 + 0.0004 * hash(`hk~s${k}`)) + hash(`hk~p${k}`)) % 1;
      const a = hash(`hk~a${k}`) * TAU + t * 0.00012;
      const elev = (hash(`hk~e${k}`) - 0.5) * 1.6, cE = Math.cos(elev), sE = Math.sin(elev);
      const dx = cE * Math.cos(a), dy = sE, dz = cE * Math.sin(a);
      const env = Math.sin(ph * Math.PI);
      // Escaping positive-energy Hawking photon (cyan-white)
      const rOut = ehR * (1.05 + ph * 2.4);
      const pOut = pj(dx * rOut, dy * rOut, dz * rOut);
      if (pOut.s > 0) {
        ctx.fillStyle = rgba(TH.ink ? C.text : '#9eeeff', 0.85 * env);
        ctx.beginPath(); ctx.arc(pOut.x, pOut.y, 1.15 + 0.65 * (1 - ph), 0, TAU); ctx.fill();
      }
      // Infalling negative-energy partner (crimson-violet)
      if (ph < 0.55) {
        const rIn = ehR * Math.max(0.4, 1.0 - ph * 1.1);
        const pIn = pj(dx * rIn, dy * rIn, dz * rIn);
        if (pIn.s > 0) {
          ctx.fillStyle = rgba(TH.ink ? C.text : '#ff6b9d', 0.58 * (1 - ph / 0.55));
          ctx.beginPath(); ctx.arc(pIn.x, pIn.y, 1.0, 0, TAU); ctx.fill();
        }
      }
    }
    // 2. High-energy Cosmic Ray tracks gently curved by galactic magnetic Lorentz force
    const RAYS = 6, span = Math.max(this.rmax || 420, 360) * 1.45;
    ctx.lineCap = 'round';
    for (let k = 0; k < RAYS; k++) {
      const cycle = (t * (0.00022 + 0.00016 * hash(`cr~s${k}`)) + hash(`cr~p${k}`)) % 1;
      if (cycle > 0.42) continue;
      const u = cycle / 0.42;
      const a0 = hash(`cr~a${k}`) * TAU + Math.floor(t * 0.00005 + k) * 1.9;
      const y0 = (hash(`cr~y${k}`) - 0.5) * span * 0.5;
      const bend = (hash(`cr~b${k}`) - 0.5) * 0.9;
      const trail = 0.22;
      const SEGS = 10;
      for (let s = 0; s < SEGS; s++) {
        const f0 = Math.max(0, u - trail * (1 - s / SEGS)), f1 = Math.max(0, u - trail * (1 - (s + 1) / SEGS));
        const pos = (f) => {
          const d = (f - 0.5) * span * 2, ang = a0 + bend * f;
          return pj(Math.cos(ang) * d, y0 + Math.sin(f * Math.PI) * 30 * bend, Math.sin(ang) * d);
        };
        const p0 = pos(f0), p1 = pos(f1);
        const al = ((s + 1) / SEGS) * Math.sin(u * Math.PI) * 0.65;
        ctx.strokeStyle = rgba(s >= SEGS - 2 && !TH.ink ? '#ffffff' : '#80e5ff', al);
        ctx.lineWidth = thin(s >= SEGS - 2 ? 1.5 : 0.85);
        ctx.beginPath(); ctx.moveTo(p0.x, p0.y); ctx.lineTo(p1.x, p1.y); ctx.stroke();
      }
    }
    ctx.restore();
  }
  drawHRDiagram(W, H, hover, shown, TH) {
    if (this.look || this.fr || W < 520 || H < 340) return;
    const nodes = this.nodes;
    if (!nodes || !nodes.length) return;
    const ctx = this.ctx, mono = this.mono(), ink = TH.ink;
    const bw = 216, bh = 136, rightOff = (this.gear || this.vmEl) ? 316 : 18;
    const x0 = Math.max(16, W - bw - rightOff), y0 = H - bh - 46;
    const padL = 24, padR = 12, padT = 22, padB = 20;
    const pw = bw - padL - padR, ph = bh - padT - padB;
    const gx0 = x0 + padL, gy0 = y0 + padT;
    ctx.save();
    // Panel glass backdrop
    ctx.fillStyle = ink ? 'rgba(245, 242, 234, 0.88)' : 'rgba(9, 11, 16, 0.82)';
    ctx.strokeStyle = ink ? 'rgba(30, 30, 30, 0.2)' : 'rgba(232, 230, 225, 0.16)';
    ctx.lineWidth = 1;
    ctx.beginPath(); ctx.rect(x0, y0, bw, bh); ctx.fill(); ctx.stroke();
    // Header
    ctx.font = `8.5px ${mono}`;
    ctx.fillStyle = rgba(C.muted, 0.85);
    ctx.fillText('H–R DIAGRAM · O B A F G K M', x0 + 8, y0 + 13);
    // Faint Main Sequence diagonal reference band
    ctx.strokeStyle = rgba(TH.acc || '#9fd8ff', 0.14);
    ctx.lineWidth = 10;
    ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(gx0 + pw * 0.08, gy0 + ph * 0.12); ctx.lineTo(gx0 + pw * 0.92, gy0 + ph * 0.88); ctx.stroke();
    // Axes
    ctx.strokeStyle = rgba(C.faint, 0.35);
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(gx0, gy0); ctx.lineTo(gx0, gy0 + ph); ctx.lineTo(gx0 + pw, gy0 + ph);
    ctx.stroke();
    // Spectral labels along X axis
    const specs = [['O', '#9bb0ff'], ['B', '#aabfff'], ['A', '#cad7ff'], ['F', '#f8f7ff'], ['G', '#fff4d6'], ['K', '#ffd2a1'], ['M', '#ff8b54']];
    ctx.textAlign = 'center';
    ctx.font = `8px ${mono}`;
    for (let i = 0; i < specs.length; i++) {
      const sx = gx0 + ((i + 0.5) / specs.length) * pw;
      ctx.fillStyle = ink ? C.text : specs[i][1];
      ctx.fillText(specs[i][0], sx, gy0 + ph + 12);
    }
    ctx.textAlign = 'left';
    // Map any note to (x, y, color) on H-R diagram
    let maxDeg = 4;
    for (let i = 0; i < nodes.length; i++) if ((nodes[i].gdeg || 0) > maxDeg) maxDeg = nodes[i].gdeg;
    const logMax = Math.log1p(maxDeg);
    const hrPos = (n) => {
      const g = n.gdeg || 0, frac = Math.min(1, Math.log1p(g) / logMax);
      const jitter = (hash(n.path + '~hr') - 0.5) * 0.14;
      const uX = Math.max(0.03, Math.min(0.97, (1 - frac) * 0.88 + 0.06 + jitter));
      const uY = Math.max(0.05, Math.min(0.95, 1 - frac * 0.88 - 0.06 + (hash(n.path + '~hy') - 0.5) * 0.08));
      const col = g >= 20 ? '#9bb0ff' : g >= 12 ? '#aabfff' : g >= 7 ? '#cad7ff' : g >= 4 ? '#f8f7ff' : g >= 2 ? '#fff4d6' : g === 1 ? '#ffd2a1' : '#ff8b54';
      return { x: gx0 + uX * pw, y: gy0 + uY * ph, col };
    };
    const step = Math.max(1, Math.floor(nodes.length / 420));
    for (let i = 0; i < nodes.length; i += step) {
      const n = nodes[i];
      if (!n || n === this.hubNode) continue;
      const p = hrPos(n);
      ctx.fillStyle = rgba(ink ? inkOf(p.col) : p.col, 0.72);
      ctx.fillRect(p.x - 1, p.y - 1, 2, 2);
    }
    // Highlight hovered or active note live on the H-R diagram!
    const act = hover || (shown && shown !== this.hubNode ? shown : null);
    if (act) {
      const p = hrPos(act);
      ctx.strokeStyle = rgba(ink ? C.text : '#ffffff', 0.9);
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(p.x - 6, p.y); ctx.lineTo(p.x + 6, p.y);
      ctx.moveTo(p.x, p.y - 6); ctx.lineTo(p.x, p.y + 6);
      ctx.stroke();
      ctx.fillStyle = ink ? C.text : '#ffffff';
      ctx.beginPath(); ctx.arc(p.x, p.y, 2.8, 0, TAU); ctx.fill();
      ctx.font = `8.5px ${mono}`;
      ctx.fillStyle = rgba(ink ? C.text : '#fffaf0', 0.95);
      const label = act.name.length > 22 ? act.name.slice(0, 21) + '…' : act.name;
      ctx.fillText(label, gx0 + 4, gy0 + 10);
    }
    ctx.restore();
  }
  drawGravityWell(t, W, H, TH, pj) {
    const S = this.plugin.settings, ctx = this.ctx, thin = (w) => Math.max(w, 1 / (this.dpr || 1));
    const op = (settingOf(S, 'gravityOpacity') / 100) * (TH.ink ? 0.25 : 0.36);
    if (op <= 0.005) return;
    const depthScale = settingOf(S, 'gravityDepth') / 100;
    const span = Math.max(this.rmax || 420, 360) * 1.28;
    const N = 19, half = span, step = (2 * half) / (N - 1);
    const yBase = 18, rSoft = Math.max(32, span * 0.095), wellD = Math.max(120, span * 0.42) * depthScale * rSoft;
    const sysList = this.starSystems || [];
    const ptsX = this.gwX || (this.gwX = new Float32Array(N * N));
    const ptsY = this.gwY || (this.gwY = new Float32Array(N * N));
    const ptsD = this.gwD || (this.gwD = new Float32Array(N * N));
    for (let iz = 0; iz < N; iz++) {
      const z = -half + iz * step;
      for (let ix = 0; ix < N; ix++) {
        const x = -half + ix * step;
        let dip = wellD / Math.hypot(x, z, rSoft);
        for (let si = 0; si < sysList.length; si++) {
          const sy = sysList[si], sr0 = Math.max(20, sy.starR * 1.6);
          dip += (sr0 * sy.starR * 3.2 * depthScale) / Math.hypot(x - sy.cx, z - sy.cz, sr0);
        }
        const p = pj(x, yBase + dip, z), idx = iz * N + ix;
        ptsX[idx] = p.x; ptsY[idx] = p.y;
        ptsD[idx] = Math.min(1, dip / Math.max(1, wellD / rSoft));
      }
    }
    const baseCol = TH.ink ? C.text : (TH.acc || '#78b8ff');
    const hotCol = TH.ink ? C.text : '#ffd88a';
    ctx.save();
    ctx.globalCompositeOperation = TH.ink ? 'source-over' : 'lighter';
    ctx.lineWidth = thin(0.8);
    for (let iz = 0; iz < N; iz++) {
      for (let ix = 0; ix < N; ix++) {
        const i0 = iz * N + ix, d0 = ptsD[i0];
        if (ix + 1 < N) {
          const i1 = i0 + 1, dm = (d0 + ptsD[i1]) * 0.5;
          ctx.strokeStyle = rgba(dm > 0.35 ? hotCol : baseCol, op * (0.28 + 0.72 * dm));
          ctx.beginPath(); ctx.moveTo(ptsX[i0], ptsY[i0]); ctx.lineTo(ptsX[i1], ptsY[i1]); ctx.stroke();
        }
        if (iz + 1 < N) {
          const i2 = i0 + N, dm = (d0 + ptsD[i2]) * 0.5;
          ctx.strokeStyle = rgba(dm > 0.35 ? hotCol : baseCol, op * (0.28 + 0.72 * dm));
          ctx.beginPath(); ctx.moveTo(ptsX[i0], ptsY[i0]); ctx.lineTo(ptsX[i2], ptsY[i2]); ctx.stroke();
        }
      }
    }
    ctx.restore();
  }
  drawMagnetosphere(t, W, H, GR, TH, pj) {
    const S = this.plugin.settings, ctx = this.ctx, thin = (w) => Math.max(w, 1 / (this.dpr || 1));
    const op = (settingOf(S, 'magnetosphereOpacity') / 100) * (TH.ink ? 0.32 : 0.45);
    if (op <= 0.005) return;
    const colA = TH.ink ? C.text : '#6fd8ff', colB = TH.ink ? C.text : (TH.acc || '#b588ff');
    const shells = [Math.max(GR * 4.4, 95), Math.max(GR * 8.4, 185)];
    const spin = t * 0.00022;
    ctx.save();
    ctx.globalCompositeOperation = TH.ink ? 'source-over' : 'lighter';
    shells.forEach((L, si) => {
      const col = si === 0 ? colA : colB;
      const lines = 8;
      for (let k = 0; k < lines; k++) {
        const phi = (k / lines) * TAU + spin * (si === 0 ? 1 : -0.65) + si * 0.39;
        const cP = Math.cos(phi), sP = Math.sin(phi);
        ctx.strokeStyle = rgba(col, op * (si === 0 ? 0.55 : 0.32));
        ctx.lineWidth = thin(si === 0 ? 0.95 : 0.7);
        ctx.beginPath();
        const SEGS = 28;
        for (let s = 0; s <= SEGS; s++) {
          const lam = -Math.PI * 0.46 + (s / SEGS) * Math.PI * 0.92;
          const cL = Math.cos(lam), sL = Math.sin(lam), r = L * cL * cL;
          const p = pj(r * cL * cP, r * sL, r * cL * sP);
          if (s) ctx.lineTo(p.x, p.y); else ctx.moveTo(p.x, p.y);
        }
        ctx.stroke();
        // Charged plasma particle spiralling from north to south pole along field line
        const u = (t * (si === 0 ? 0.00055 : 0.00038) + k * 0.273 + si * 0.5) % 1;
        const lam = -Math.PI * 0.45 + u * Math.PI * 0.9;
        const cL = Math.cos(lam), sL = Math.sin(lam), r = L * cL * cL;
        const pp = pj(r * cL * cP, r * sL, r * cL * sP);
        if (pp.s > 0 && pp.x > -20 && pp.x < W + 20 && pp.y > -20 && pp.y < H + 20) {
          const env = Math.sin(u * Math.PI);
          ctx.fillStyle = rgba(TH.ink ? col : '#ffffff', Math.min(1, op * 1.7 * env));
          ctx.beginPath(); ctx.arc(pp.x, pp.y, si === 0 ? 1.8 : 1.35, 0, TAU); ctx.fill();
        }
      }
    });
    ctx.restore();
  }
  drawClusterNebulas(tm, W, H, TH, pj) {
    if (TH.ink) return;
    const S = this.plugin.settings, ctx = this.ctx;
    const op = (settingOf(S, 'clusterNebulaOpacity') / 100) * 0.22;
    if (op <= 0.004) return;
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    const puff = (x, y, rad, col, al) => {
      if (!(rad > 8) || al <= 0.003) return;
      if (x < -rad || x > W + rad || y < -rad || y > H + rad) return;
      const g = ctx.createRadialGradient(x, y, 0, x, y, rad);
      g.addColorStop(0, rgba(col, al));
      g.addColorStop(0.45, rgba(col, al * 0.42));
      g.addColorStop(1, rgba(col, 0));
      ctx.fillStyle = g;
      ctx.beginPath(); ctx.arc(x, y, rad, 0, TAU); ctx.fill();
    };
    const preset = settingOf(S, 'planetColors'), PRE = PRESETS[preset] || null;
    const rpKey = settingOf(S, 'ringPreset'), RP = RING_PRESETS[rpKey] || null;
    const palCol = (i) => (RP ? RP[i % RP.length] : PRE ? PRE[i % PRE.length] : (TH.acc || CLASSIC[i % CLASSIC.length]));
    const rings = this.rings || [], RC = this.rcs, RS = this.rss;
    let drawn = 0;
    for (let i = 1; i < rings.length && drawn < 16; i++) {
      const r = rings[i];
      if (!r || r.sys || r.fresh || (r.count || 0) < 3) continue;
      const col = r.ringCol || r.planetCol || palCol(i);
      const c = RC[i] || 1, s = RS[i] || 0;
      const puffsPerRing = rings.length > 8 ? 2 : 3;
      for (let k = 0; k < puffsPerRing && drawn < 16; k++) {
        const th = (k / puffsPerRing) * TAU + i * 1.37;
        const lx = Math.cos(th) * r.radius, lz = Math.sin(th) * r.radius;
        const x0 = lx * c - lz * s, z0 = lx * s + lz * c;
        const y1 = -z0 * r.si, z1 = z0 * r.ci;
        const p = pj(x0 * r.ca + z1 * r.sa, y1, -x0 * r.sa + z1 * r.ca);
        if (p.s <= 0) continue;
        const rad = Math.min(240, Math.max(28, (55 + (r.spread || 12) * 2.2) * p.s));
        puff(p.x, p.y, rad, col, op * 0.72 * (0.4 + 0.6 * Math.max(0, Math.min(1, p.near))));
        drawn++;
      }
    }
    if (this.starSystems && this.starSystems.length) {
      for (const sys of this.starSystems) {
        if (sys.ps <= 0) continue;
        const rad = Math.min(340, Math.max(36, sys.sysR * sys.ps * 0.92));
        puff(sys.px, sys.py, rad, sys.color, op * 0.95 * (0.45 + 0.55 * Math.max(0, Math.min(1, sys.pn))));
      }
    }
    ctx.restore();
  }
  drawCometTails(tm, now, W, H, TH, pj) {
    const S = this.plugin.settings, ctx = this.ctx, nodes = this.nodes, rings = this.rings;
    if (!nodes || !nodes.length || !rings) return;
    const winMs = Math.max(1, +settingOf(S, 'cometDays') || 3) * 86400000;
    const cands = [];
    for (let i = 0; i < nodes.length; i++) {
      const n = nodes[i];
      if (!n || n === this.hubNode || !n.l || (n.v ?? 1) < 0.4 || !n.file || !n.file.stat) continue;
      const age = now - n.file.stat.mtime;
      if (age >= 0 && age <= winMs) cands.push({ n, age });
    }
    if (!cands.length) return;
    cands.sort((a, b) => a.age - b.age);
    const maxC = Math.min(26, cands.length);
    const RC = this.rcs, RS = this.rss, ink = TH.ink;
    ctx.save();
    ctx.globalCompositeOperation = ink ? 'source-over' : 'lighter';
    ctx.lineCap = 'round';
    const segs = 7;
    for (let ci = 0; ci < maxC; ci++) {
      const { n, age } = cands[ci], r = rings[n.ring];
      if (!r || !r.w) continue;
      if (n.px < -60 || n.px > W + 60 || n.py < -60 || n.py > H + 60) continue;
      const freshK = 1 - (age / winMs) * 0.65;
      const col = ink ? inkOf(n.color || C.sand) : (n.color || C.sand);
      const baseA = -(r.w || 0) * tm + (r.ph || 0);
      const stepAng = Math.sign(r.w || 1) * Math.min(0.055, Math.max(0.018, 0.028 * (1 + freshK * 0.5)));
      const ox = r.sys ? r.sys.cx : 0, oy = r.sys ? r.sys.cy : 0, oz = r.sys ? r.sys.cz : 0;
      const lx = n.l.x, ly = n.l.y, lz = n.l.z;
      let px0 = n.px, py0 = n.py;
      const baseW = Math.max(1.2, Math.min(4.2, (n.ps / (this.k || 1)) * 2.4 * this.planetScale()));
      for (let s = 1; s <= segs; s++) {
        const a = baseA + stepAng * s;
        const cs = Math.cos(a), sn = Math.sin(a);
        const x0 = lx * cs - lz * sn, z0 = lx * sn + lz * cs;
        const y1 = ly * r.ci - z0 * r.si, z1 = ly * r.si + z0 * r.ci;
        const p = pj(x0 * r.ca + z1 * r.sa + ox, y1 + oy, -x0 * r.sa + z1 * r.ca + oz);
        const f = 1 - s / (segs + 0.5);
        ctx.strokeStyle = rgba(s <= 2 && !ink ? '#fffaf0' : col, 0.55 * freshK * f * f * (0.45 + 0.55 * n.pn));
        ctx.lineWidth = Math.max(0.5, baseW * f);
        ctx.beginPath(); ctx.moveTo(px0, py0); ctx.lineTo(p.x, p.y); ctx.stroke();
        px0 = p.x; py0 = p.y;
      }
    }
    ctx.restore();
  }
  drawPulsarBeams(t, W, H, TH) {
    const ctx = this.ctx, ink = TH.ink;
    const sources = [];
    if (this.starSystems && this.starSystems.length) {
      const msStyle = settingOf(this.plugin.settings, 'multiStarStyle') || 'blackhole';
      for (const sys of this.starSystems) {
        const skipPulsar = msStyle === 'blackhole' || msStyle === 'planet' || (msStyle === 'mixed' && sys.kind === 'planet');
        if (skipPulsar) continue;
        if (sys.ps > 0 && sys.px > -80 && sys.px < W + 80 && sys.py > -80 && sys.py < H + 80) {
          sources.push({ x: sys.px, y: sys.py, col: sys.color, len: Math.min(180, Math.max(38, sys.sr * 5.2)), w: Math.max(2.2, sys.sr * 0.24), key: sys.name, depth: sys.pn });
        }
      }
    }
    if (this.plist && this.plist.length) {
      const hubs = [];
      for (let i = 0; i < this.plist.length; i++) {
        const n = this.plist[i];
        if (n !== this.hubNode && n.gdeg >= 6 && (n.v ?? 1) >= 0.8 && n.px > -40 && n.px < W + 40 && n.py > -40 && n.py < H + 40) hubs.push(n);
      }
      hubs.sort((a, b) => b.gdeg - a.gdeg);
      const take = Math.min(4, hubs.length);
      for (let i = 0; i < take; i++) {
        const n = hubs[i];
        sources.push({ x: n.px, y: n.py, col: n.color || C.sand, len: Math.min(95, Math.max(26, (n.ps / (this.k || 1)) * 32)), w: 1.8, key: n.path, depth: n.pn });
      }
    }
    if (!sources.length) return;
    ctx.save();
    ctx.globalCompositeOperation = ink ? 'source-over' : 'lighter';
    for (const s of sources) {
      const col = ink ? inkOf(s.col) : s.col;
      const spd = 0.00048 * (0.65 + 0.7 * hash(s.key + '~ps'));
      const ang = t * spd + hash(s.key + '~pa') * TAU;
      const pulse = 0.65 + 0.35 * Math.sin(t * 0.0022 + hash(s.key + '~pp') * TAU);
      const depthA = (0.4 + 0.6 * Math.max(0, Math.min(1, s.depth))) * pulse;
      for (let dir = -1; dir <= 1; dir += 2) {
        const a = ang + (dir < 0 ? Math.PI : 0);
        const dx = Math.cos(a), dy = Math.sin(a), nx = -dy, ny = dx;
        const ex = s.x + dx * s.len, ey = s.y + dy * s.len;
        const flare = s.w * 2.8;
        const g = ctx.createLinearGradient(s.x, s.y, ex, ey);
        g.addColorStop(0, rgba(ink ? col : '#ffffff', 0.68 * depthA));
        g.addColorStop(0.25, rgba(col, 0.38 * depthA));
        g.addColorStop(1, rgba(col, 0));
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.moveTo(s.x + nx * (s.w * 0.35), s.y + ny * (s.w * 0.35));
        ctx.lineTo(ex + nx * flare, ey + ny * flare);
        ctx.lineTo(ex - nx * flare, ey - ny * flare);
        ctx.lineTo(s.x - nx * (s.w * 0.35), s.y - ny * (s.w * 0.35));
        ctx.closePath();
        ctx.fill();
      }
    }
    ctx.restore();
  }
  spawnClickRipple(x, y, col, scale = 1) {
    if (!settingOf(this.plugin.settings, 'clickRipples')) return;
    if (!Number.isFinite(x) || !Number.isFinite(y)) return;
    const list = this.clickRipples || (this.clickRipples = []);
    list.push({ x, y, col: col || C.sand, scale, t0: performance.now(), dur: 1150 });
    if (list.length > 10) list.shift();
  }
  drawAnamorphicFlare(t, W, H, gp, GR, TH) {
    if (TH.ink || !gp || gp.s <= 0) return;
    const S = this.plugin.settings;
    if (!settingOf(S, 'blackHoleEnabled')) return;
    const inten = settingOf(S, 'lensFlareIntensity') / 100;
    if (inten <= 0.01) return;
    const rPx = GR * gp.s;
    if (rPx < 3 || gp.x < -W * 0.4 || gp.x > W * 1.4 || gp.y < -H * 0.4 || gp.y > H * 1.4) return;
    const ctx = this.ctx;
    const bhKey = settingOf(S, 'blackHoleColor');
    const bhMap = { auto: TH.acc || '#f0b868', gold: '#f5c26b', ice: '#7ecbff', violet: '#b983ff', crimson: '#ff647c', emerald: '#5ee8b7', cyan: '#4bf2ff', white: '#e8f0ff', sakura: '#ff9ec7', solar: '#ff9442', azure: '#5ca4ff', magenta: '#ff5cd6', aurora: '#5eead4', champagne: '#f2d9a0', indigo: '#7e8cff', coral: '#ff8a75', custom: settingOf(S, 'blackHoleColorCustom') };
    const col = bhMap[bhKey] || TH.acc || '#f0b868';
    const anaBlue = '#88d2ff';
    const scaleK = Math.min(1.35, Math.max(0.28, rPx / 44)) * inten;
    const shimmer = 0.92 + 0.08 * Math.sin(t * 0.0018);
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    // 1. Soft optical core bloom around the black hole
    const bR = Math.min(Math.max(W, H) * 0.48, rPx * 4.2);
    const gBloom = ctx.createRadialGradient(gp.x, gp.y, rPx * 0.35, gp.x, gp.y, bR);
    gBloom.addColorStop(0, rgba('#fff7e8', Math.min(0.32, 0.2 * scaleK * shimmer)));
    gBloom.addColorStop(0.28, rgba(col, Math.min(0.22, 0.13 * scaleK * shimmer)));
    gBloom.addColorStop(0.65, rgba(anaBlue, Math.min(0.08, 0.045 * scaleK)));
    gBloom.addColorStop(1, rgba(col, 0));
    ctx.fillStyle = gBloom;
    ctx.beginPath(); ctx.arc(gp.x, gp.y, bR, 0, TAU); ctx.fill();
    // 2. Horizontal Anamorphic Lens Streak (gently reacts to camera yaw)
    const stW = Math.min(W * 0.92, Math.max(140, rPx * 13.5 * Math.min(1.3, inten)));
    const stH = Math.max(2.2, Math.min(14, rPx * 0.22));
    ctx.save();
    ctx.translate(gp.x, gp.y);
    ctx.rotate(Math.sin(this.yaw || 0) * 0.032);
    // Wide soft cyan-tinted anamorphic ribbon
    const gRib = ctx.createLinearGradient(-stW, 0, stW, 0);
    gRib.addColorStop(0, rgba(anaBlue, 0));
    gRib.addColorStop(0.28, rgba(anaBlue, Math.min(0.18, 0.095 * scaleK * shimmer)));
    gRib.addColorStop(0.46, rgba(col, Math.min(0.38, 0.22 * scaleK * shimmer)));
    gRib.addColorStop(0.5, rgba('#ffffff', Math.min(0.55, 0.34 * scaleK * shimmer)));
    gRib.addColorStop(0.54, rgba(col, Math.min(0.38, 0.22 * scaleK * shimmer)));
    gRib.addColorStop(0.72, rgba(anaBlue, Math.min(0.18, 0.095 * scaleK * shimmer)));
    gRib.addColorStop(1, rgba(anaBlue, 0));
    ctx.fillStyle = gRib;
    ctx.beginPath(); ctx.ellipse(0, 0, stW, stH, 0, 0, TAU); ctx.fill();
    // Razor-thin hot center filament
    const gFil = ctx.createLinearGradient(-stW * 0.65, 0, stW * 0.65, 0);
    gFil.addColorStop(0, rgba('#ffffff', 0));
    gFil.addColorStop(0.42, rgba('#fff8ea', Math.min(0.35, 0.2 * scaleK * shimmer)));
    gFil.addColorStop(0.5, rgba('#ffffff', Math.min(0.72, 0.45 * scaleK * shimmer)));
    gFil.addColorStop(0.58, rgba('#fff8ea', Math.min(0.35, 0.2 * scaleK * shimmer)));
    gFil.addColorStop(1, rgba('#ffffff', 0));
    ctx.fillStyle = gFil;
    ctx.beginPath(); ctx.ellipse(0, 0, stW * 0.65, Math.max(0.85, stH * 0.22), 0, 0, TAU); ctx.fill();
    ctx.restore();
    // 3. Subtle optical lens ghosts mirrored across screen center
    const dx = gp.x - W * 0.5, dy = gp.y - H * 0.5;
    if (Math.hypot(dx, dy) > 24) {
      const ghosts = [[-0.45, 0.28, anaBlue, 0.06], [-0.95, 0.48, col, 0.045], [0.55, 0.18, '#fff4dc', 0.05]];
      for (const [m, sz, gc, ga] of ghosts) {
        const gx = W * 0.5 + dx * m, gy = H * 0.5 + dy * m, gr = Math.max(8, Math.min(48, rPx * sz));
        const gg = ctx.createRadialGradient(gx, gy, gr * 0.2, gx, gy, gr);
        gg.addColorStop(0, rgba(gc, ga * scaleK));
        gg.addColorStop(0.75, rgba(gc, ga * 0.45 * scaleK));
        gg.addColorStop(1, rgba(gc, 0));
        ctx.fillStyle = gg;
        ctx.beginPath(); ctx.arc(gx, gy, gr, 0, TAU); ctx.fill();
      }
    }
    ctx.restore();
  }
  drawForegroundDust(t, W, H, TH) {
    const S = this.plugin.settings, op = (settingOf(S, 'fgDustOpacity') / 100) * (TH.ink ? 0.22 : 0.42);
    if (op <= 0.005) return;
    if (!this.fgDustPts) {
      const R = rng(0x5a7f3);
      this.fgDustPts = Array.from({ length: 72 }, () => ({
        u: R(), v: R(),
        layer: 0.45 + R() * 1.35,
        vx: (R() - 0.5) * 0.000014,
        vy: (R() - 0.5) * 0.00001,
        sz: 0.7 + Math.pow(R(), 2.2) * 2.1,
        br: 0.35 + R() * 0.65,
        ph: R() * TAU,
        warm: R() < 0.35,
      }));
    }
    const ctx = this.ctx, yaw = this.yaw || 0, pitch = this.pitch || 0, zm = Math.log(Math.max(0.05, this.zoom || 1));
    ctx.save();
    ctx.globalCompositeOperation = TH.ink ? 'source-over' : 'lighter';
    for (const d of this.fgDustPts) {
      const px0 = d.u + d.vx * t - yaw * 0.16 * d.layer + zm * 0.03 * (d.u - 0.5) * d.layer;
      const py0 = d.v + d.vy * t - pitch * 0.16 * d.layer + zm * 0.03 * (d.v - 0.5) * d.layer;
      const x = ((px0 % 1) + 1) % 1 * W;
      const y = ((py0 % 1) + 1) % 1 * H;
      const tw = 0.65 + 0.35 * Math.sin(t * 0.0014 * d.layer + d.ph);
      const al = op * d.br * tw * (0.55 + 0.45 * Math.min(1, d.layer / 1.5));
      const col = TH.ink ? C.text : (d.warm ? '#ffe6c2' : '#cfe6ff');
      if (d.sz > 1.75 && !TH.ink) {
        const gr = d.sz * 3.2;
        const g = ctx.createRadialGradient(x, y, 0, x, y, gr);
        g.addColorStop(0, rgba(col, al * 0.75));
        g.addColorStop(0.45, rgba(col, al * 0.24));
        g.addColorStop(1, rgba(col, 0));
        ctx.fillStyle = g;
        ctx.beginPath(); ctx.arc(x, y, gr, 0, TAU); ctx.fill();
      } else {
        ctx.fillStyle = rgba(col, al);
        ctx.beginPath(); ctx.arc(x, y, d.sz, 0, TAU); ctx.fill();
      }
    }
    ctx.restore();
  }
  drawConstellationOverlay(t, W, H, hover, shown, foc, TH, gx, gy, curveK, pj) {
    const ctx = this.ctx, S = this.plugin.settings, thin = (w) => Math.max(w, 1 / (this.dpr || 1));
    const col = TH.ink ? C.text : (TH.acc || '#a8d8ff');
    const center = hover || (shown && shown !== this.hubNode ? shown : null);
    const showGrid = !!settingOf(S, 'celestialGrid');
    const showLabels = !!settingOf(S, 'constellationLabels');
    const mono = this.mono();
    const GREEK = ['α', 'β', 'γ', 'δ', 'ε', 'ζ'];
    ctx.save();
    ctx.globalCompositeOperation = TH.ink ? 'source-over' : 'lighter';
    // 1. Classical 3D Celestial Coordinate Grid (RA meridians + Dec parallels)
    if (showGrid && pj) {
      const gridR = Math.max(this.rmax || 420, 360) * 1.32;
      const gA = (center ? 0.055 : 0.095) * (TH.ink ? 0.85 : 1);
      ctx.strokeStyle = rgba(col, gA);
      ctx.lineWidth = thin(0.7);
      // Declination parallels: -60, -30, 0 (equator), +30, +60
      const decs = [-60, -30, 0, 30, 60];
      for (const deg of decs) {
        const lat = (deg * Math.PI) / 180, cL = Math.cos(lat), sL = Math.sin(lat), rr = gridR * cL, yy = gridR * sL;
        ctx.strokeStyle = rgba(col, deg === 0 ? gA * 1.75 : gA);
        ctx.setLineDash(deg === 0 ? [] : [3, 6]);
        ctx.beginPath();
        for (let s = 0; s <= 72; s++) {
          const th = (s / 72) * TAU, p = pj(Math.cos(th) * rr, yy, Math.sin(th) * rr);
          if (s) ctx.lineTo(p.x, p.y); else ctx.moveTo(p.x, p.y);
        }
        ctx.stroke();
        if (showLabels && deg !== 0 && !this.look && !this.fr) {
          const pl = pj(rr, yy, 0);
          if (pl.s > 0 && pl.x > 16 && pl.x < W - 30 && pl.y > 16 && pl.y < H - 16) {
            ctx.font = `8.5px ${mono}`;
            ctx.fillStyle = rgba(col, gA * 3.4);
            ctx.fillText(`${deg > 0 ? '+' : ''}${deg}°`, pl.x + 4, pl.y - 3);
          }
        }
      }
      ctx.setLineDash([2, 6]);
      // Right Ascension meridians: 0h, 3h, 6h, 9h, 12h, 15h, 18h, 21h
      for (let h = 0; h < 8; h++) {
        const ra = (h / 8) * TAU, cR = Math.cos(ra), sR = Math.sin(ra);
        ctx.strokeStyle = rgba(col, h % 2 === 0 ? gA * 1.25 : gA * 0.8);
        ctx.beginPath();
        for (let s = 0; s <= 40; s++) {
          const lat = -Math.PI * 0.44 + (s / 40) * Math.PI * 0.88;
          const p = pj(Math.cos(lat) * cR * gridR, Math.sin(lat) * gridR, Math.cos(lat) * sR * gridR);
          if (s) ctx.lineTo(p.x, p.y); else ctx.moveTo(p.x, p.y);
        }
        ctx.stroke();
        if (showLabels && h % 2 === 0 && !this.look && !this.fr) {
          const pe = pj(cR * gridR, 0, sR * gridR);
          if (pe.s > 0 && pe.x > 20 && pe.x < W - 36 && pe.y > 20 && pe.y < H - 20) {
            ctx.font = `8.5px ${mono}`;
            ctx.fillStyle = rgba(col, gA * 4.0);
            ctx.fillText(`${String(h * 3).padStart(2, '0')}h RA`, pe.x + 5, pe.y - 4);
          }
        }
      }
      ctx.setLineDash([]);
    }
    const reticle = (x, y, rad, al, main, cCol = col, greek = '') => {
      if (x < -30 || x > W + 30 || y < -30 || y > H + 30) return;
      ctx.strokeStyle = rgba(main && !TH.ink ? '#ffffff' : cCol, al);
      ctx.lineWidth = thin(main ? 1.05 : 0.75);
      const arm = rad * (main ? 2.4 : 1.7), gap = rad * 0.72;
      ctx.beginPath();
      ctx.moveTo(x - arm, y); ctx.lineTo(x - gap, y);
      ctx.moveTo(x + gap, y); ctx.lineTo(x + arm, y);
      ctx.moveTo(x, y - arm); ctx.lineTo(x, y - gap);
      ctx.moveTo(x, y + gap); ctx.lineTo(x, y + arm);
      ctx.stroke();
      if (main) {
        ctx.setLineDash([3, 4]);
        ctx.beginPath(); ctx.arc(x, y, rad * 1.85, 0, TAU); ctx.stroke();
        ctx.setLineDash([]);
      }
      if (greek && showLabels && !this.look && !this.fr) {
        ctx.font = `italic ${main ? 11 : 9.5}px Georgia, serif`;
        ctx.fillStyle = rgba(main && !TH.ink ? '#fffaf0' : cCol, Math.min(1, al * 1.25));
        ctx.fillText(greek, x + rad * 1.1 + 3, y - rad * 0.75);
      }
    };
    const drawEdgeCurve = (ax, ay, bx, by) => {
      ctx.moveTo(ax, ay);
      if (curveK > 0.005) {
        const mx = (ax + bx) * 0.5, my = (ay + by) * 0.5;
        ctx.quadraticCurveTo(mx + (gx - mx) * curveK, my + (gy - my) * curveK, bx, by);
      } else ctx.lineTo(bx, by);
    };
    // 2. Full Sky Constellations: render subtle star-chart skeletons for every major folder/cluster
    if (this.rings && this.rings.length > 1 && this.nodes && this.nodes.length) {
      const dimAll = center ? 0.28 : 1;
      const byRing = new Map();
      for (let i = 0; i < this.nodes.length; i++) {
        const n = this.nodes[i];
        if (!n || n === this.hubNode || n.ring < 1 || (n.v ?? 1) < 0.4) continue;
        if (n.px < -30 || n.px > W + 30 || n.py < -30 || n.py > H + 30) continue;
        let arr = byRing.get(n.ring);
        if (!arr) { arr = []; byRing.set(n.ring, arr); }
        arr.push(n);
      }
      const clusters = [...byRing.entries()]
        .filter(([ri, arr]) => arr.length >= 3 && this.rings[ri] && !this.rings[ri].fresh)
        .sort((a, b) => b[1].length - a[1].length)
        .slice(0, 12);
      const labelBoxes = [];
      for (const [ri, arr] of clusters) {
        const ring = this.rings[ri];
        const rCol = TH.ink ? C.text : (ring.ringCol || ring.planetCol || col);
        const isFocRing = foc === ri;
        const cBoost = isFocRing ? 1.65 : (foc !== null ? 0.3 : 1);
        // Pick top 7 brightest/most-connected stars in this cluster
        const stars = arr.slice().sort((a, b) => (b.gdeg - a.gdeg) || (b.score - a.score)).slice(0, 7);
        if (stars.length < 2) continue;
        // Build a clean Minimum Spanning Tree (Prim's) so constellation lines never tangle
        const used = new Uint8Array(stars.length);
        used[0] = 1;
        const mst = [];
        for (let step = 1; step < stars.length; step++) {
          let bi = -1, bj = -1, bd = Infinity;
          for (let i = 0; i < stars.length; i++) {
            if (!used[i]) continue;
            for (let j = 0; j < stars.length; j++) {
              if (used[j]) continue;
              const d = (stars[i].px - stars[j].px) ** 2 + (stars[i].py - stars[j].py) ** 2;
              if (d < bd) { bd = d; bi = i; bj = j; }
            }
          }
          if (bi >= 0 && bj >= 0 && bd < (W * 0.45) ** 2) { used[bj] = 1; mst.push([stars[bi], stars[bj]]); }
        }
        if (!mst.length) continue;
        // Draw constellation skeleton lines
        ctx.strokeStyle = rgba(rCol, Math.min(0.75, 0.24 * cBoost * dimAll));
        ctx.lineWidth = thin(isFocRing ? 1.05 : 0.75);
        ctx.beginPath();
        for (const [a, b] of mst) drawEdgeCurve(a.px, a.py, b.px, b.py);
        ctx.stroke();
        // Draw astronomical reticles + Greek letters (α, β, γ) for top 3 stars of each constellation
        let cx = 0, cy = 0;
        for (let si = 0; si < stars.length; si++) {
          const st = stars[si];
          cx += st.px; cy += st.py;
          reticle(st.px, st.py, si === 0 ? 5.2 : 3.6, Math.min(0.85, (si === 0 ? 0.55 : 0.34) * cBoost * dimAll), si === 0 && isFocRing, rCol, si < 3 ? GREEK[si] : '');
        }
        // Constellation name at cluster centroid (spaced astronomical uppercase)
        if (showLabels && !this.look && !this.fr && ring.name) {
          cx /= stars.length; cy /= stars.length;
          const overlap = labelBoxes.some((b) => Math.abs(b.x - cx) < 95 && Math.abs(b.y - cy) < 22);
          if (!overlap && cx > 40 && cx < W - 40 && cy > 40 && cy < H - 40) {
            labelBoxes.push({ x: cx, y: cy });
            const spaced = String(ring.sub ? ring.subName : ring.name).toUpperCase().slice(0, 18).split('').join(' ');
            ctx.save();
            ctx.textAlign = 'center';
            ctx.font = `9px ${mono}`;
            ctx.fillStyle = rgba(rCol, Math.min(0.72, 0.36 * cBoost * dimAll));
            ctx.fillText(spaced, cx, cy - 10);
            ctx.restore();
          }
        }
      }
    }
    // 3. Spotlight Constellation for hovered / open note
    if (center && center.adj && center.adj.length) {
      const pts = [];
      for (const b of center.adj) {
        if (b && b !== this.hubNode && (b.v ?? 1) >= 0.3 && b.px > -40 && b.px < W + 40 && b.py > -40 && b.py < H + 40) pts.push(b);
        if (pts.length >= 24) break;
      }
      pts.sort((a, b) => b.gdeg - a.gdeg);
      if (pts.length >= 2) {
        const sorted = pts.slice().sort((a, b) => Math.atan2(a.py - center.py, a.px - center.px) - Math.atan2(b.py - center.py, b.px - center.px));
        ctx.fillStyle = rgba(col, TH.ink ? 0.045 : 0.06);
        ctx.beginPath();
        ctx.moveTo(sorted[0].px, sorted[0].py);
        for (let i = 1; i < sorted.length; i++) ctx.lineTo(sorted[i].px, sorted[i].py);
        ctx.closePath();
        ctx.fill();
        ctx.strokeStyle = rgba(col, 0.28);
        ctx.lineWidth = thin(0.8);
        ctx.setLineDash([4, 6]);
        ctx.stroke();
        ctx.setLineDash([]);
      }
      reticle(center.px, center.py, 7.8, 0.92, true, col, GREEK[0]);
      for (let i = 0; i < pts.length; i++) {
        reticle(pts[i].px, pts[i].py, 4.6, 0.62, false, col, i + 1 < GREEK.length ? GREEK[i + 1] : '');
      }
    }
    ctx.restore();
  }
  tracePath(fromPath, toPath) {
    const start = this.byPath && this.byPath.get(fromPath), goal = this.byPath && this.byPath.get(toPath);
    if (!start || !goal) return;
    if (this.tracedPath && this.tracedPath[0] === start && this.tracedPath[this.tracedPath.length - 1] === goal) {
      this.tracedPath = null; this.tracedSet = null; this.toast('path cleared'); return;
    }
    // BFS shortest path across the vault graph
    const prev = new Map([[start, null]]), q = [start];
    let found = false;
    for (let qi = 0; qi < q.length; qi++) {
      const u = q[qi];
      if (u === goal) { found = true; break; }
      for (const v of u.adj || []) {
        if (!v || prev.has(v)) continue;
        prev.set(v, u);
        q.push(v);
      }
    }
    if (!found) {
      this.tracedPath = null; this.tracedSet = null;
      this.toast('no link path between those two notes', 2200);
      return;
    }
    const path = [];
    for (let cur = goal; cur; cur = prev.get(cur)) path.push(cur);
    path.reverse();
    this.tracedPath = path;
    this.tracedSet = new Set(path);
    this.spawnClickRipple(goal.px, goal.py, '#7be3ff', 1.5);
    this.toast(`PATH · ${path.length - 1} HOPS · ESC TO CLEAR`, 2800);
  }
  drawTracedPath(t, W, H, TH, gx, gy, curveK) {
    const path = this.tracedPath, anc = this.pathAnchor;
    if ((!path || path.length < 2) && !anc) return;
    const ctx = this.ctx, thin = (w) => Math.max(w, 1 / (this.dpr || 1)), mono = this.mono();
    const colA = TH.ink ? C.text : '#7be3ff', colB = TH.ink ? C.text : '#ffe6a3';
    if (anc && (!path || path.length < 2)) {
      ctx.save();
      ctx.globalCompositeOperation = TH.ink ? 'source-over' : 'lighter';
      const p = 0.5 + 0.5 * Math.sin(t / 300);
      ctx.strokeStyle = rgba(colA, 0.92);
      ctx.lineWidth = thin(1.4);
      ctx.beginPath(); ctx.arc(anc.px, anc.py, 9 + 3 * p, 0, TAU); ctx.stroke();
      ctx.font = `9.5px ${mono}`;
      ctx.fillStyle = rgba(TH.ink ? C.text : '#fffaf0', 0.95);
      ctx.fillText(`START · ${anc.name} (SHIFT+CLICK TARGET)`, anc.px + 14, anc.py + 3);
      ctx.restore();
      return;
    }
    const bez = (ax, ay, bx, by, u) => {
      if (curveK <= 0.005) return [ax + (bx - ax) * u, ay + (by - ay) * u];
      const mx = (ax + bx) * 0.5, my = (ay + by) * 0.5, cx = mx + (gx - mx) * curveK, cy = my + (gy - my) * curveK, m = 1 - u;
      return [m * m * ax + 2 * m * u * cx + u * u * bx, m * m * ay + 2 * m * u * cy + u * u * by];
    };
    ctx.save();
    ctx.globalCompositeOperation = TH.ink ? 'source-over' : 'lighter';
    ctx.lineCap = 'round';
    // Glowing outer & crisp inner plasma beam along each hop
    for (let i = 0; i < path.length - 1; i++) {
      const a = path[i], b = path[i + 1];
      const mx = (a.px + b.px) * 0.5, my = (a.py + b.py) * 0.5;
      const cx = mx + (gx - mx) * curveK, cy = my + (gy - my) * curveK;
      const g = ctx.createLinearGradient(a.px, a.py, b.px, b.py);
      g.addColorStop(0, colA); g.addColorStop(1, colB);
      ctx.strokeStyle = g;
      ctx.globalAlpha = 0.34;
      ctx.lineWidth = thin(5.2);
      ctx.beginPath(); ctx.moveTo(a.px, a.py);
      if (curveK > 0.005) ctx.quadraticCurveTo(cx, cy, b.px, b.py); else ctx.lineTo(b.px, b.py);
      ctx.stroke();
      ctx.globalAlpha = 0.92;
      ctx.lineWidth = thin(1.65);
      ctx.stroke();
      // Sequential energy pulse travelling along the path
      const total = path.length - 1, uAll = ((t * 0.00055) % 1) * total;
      if (uAll >= i && uAll <= i + 1) {
        const u = uAll - i, p = bez(a.px, a.py, b.px, b.py, u);
        ctx.fillStyle = TH.ink ? colA : '#ffffff';
        ctx.globalAlpha = 1;
        ctx.beginPath(); ctx.arc(p[0], p[1], 3.2, 0, TAU); ctx.fill();
      }
    }
    // Numbered astronomical waypoint markers along the path
    ctx.globalAlpha = 1;
    for (let i = 0; i < path.length; i++) {
      const n = path[i];
      if (n.px < -30 || n.px > W + 30 || n.py < -30 || n.py > H + 30) continue;
      const end = i === 0 || i === path.length - 1;
      ctx.strokeStyle = rgba(end ? '#ffffff' : colB, 0.9);
      ctx.lineWidth = thin(1.3);
      ctx.beginPath(); ctx.arc(n.px, n.py, end ? 9.5 : 7, 0, TAU); ctx.stroke();
      ctx.font = `9.5px ${mono}`;
      ctx.fillStyle = rgba(TH.ink ? C.text : '#fffaf0', 0.95);
      ctx.fillText(`${i + 1}. ${n.name}`, n.px + 12, n.py + 3);
    }
    ctx.restore();
  }
  drawClickRipples(now, TH) {
    const list = this.clickRipples;
    if (!list || !list.length) return;
    const ctx = this.ctx, ink = TH.ink;
    ctx.save();
    ctx.globalCompositeOperation = ink ? 'source-over' : 'lighter';
    for (let i = list.length - 1; i >= 0; i--) {
      const rp = list[i], k = (now - rp.t0) / rp.dur;
      if (k >= 1) { list.splice(i, 1); continue; }
      const ease = 1 - Math.pow(1 - k, 3), fade = Math.pow(1 - k, 1.6);
      const col = ink ? inkOf(rp.col) : rp.col;
      for (let ring = 0; ring < 3; ring++) {
        const rk = Math.max(0, ease - ring * 0.14);
        if (rk <= 0) continue;
        const rad = (8 + 86 * rk) * rp.scale;
        ctx.strokeStyle = rgba(ring === 0 && !ink ? '#ffffff' : col, fade * (ring === 0 ? 0.65 : ring === 1 ? 0.38 : 0.2));
        ctx.lineWidth = Math.max(0.6, (2.2 - ring * 0.55) * (1 - k * 0.6));
        ctx.beginPath(); ctx.arc(rp.x, rp.y, rad, 0, TAU); ctx.stroke();
      }
    }
    ctx.restore();
  }
  drawLinkPulses(t, W, H, FH, FS, LINES, lc, flc, TH, gx = 0, gy = 0, curveK = 0) {
    const ctx = this.ctx, S = this.plugin.settings;
    const spd = (settingOf(S, 'linkPulseSpeed') / 100) * 0.00058;
    if (spd <= 0) return;
    const col = TH.ink ? inkOf(flc) : flc, colAmb = TH.ink ? inkOf(lc) : lc;
    ctx.save();
    ctx.globalCompositeOperation = TH.ink ? 'source-over' : 'lighter';
    ctx.lineCap = 'round';
    const bez = (ax, ay, bx, by, u) => {
      if (curveK <= 0.005) return [ax + (bx - ax) * u, ay + (by - ay) * u];
      const mx = (ax + bx) * 0.5, my = (ay + by) * 0.5, cx = mx + (gx - mx) * curveK, cy = my + (gy - my) * curveK, m = 1 - u;
      return [m * m * ax + 2 * m * u * cx + u * u * bx, m * m * ay + 2 * m * u * cy + u * u * by];
    };
    const pulseSeg = (ax, ay, bx, by, u, len, rad, al, c) => {
      const u0 = Math.max(0, u - len), p0 = bez(ax, ay, bx, by, u0), p1 = bez(ax, ay, bx, by, u);
      const x0 = p0[0], y0 = p0[1], x1 = p1[0], y1 = p1[1];
      if ((x1 < -20 || x1 > W + 20 || y1 < -20 || y1 > H + 20) && (x0 < -20 || x0 > W + 20 || y0 < -20 || y0 > H + 20)) return;
      const env = Math.sin(u * Math.PI);
      const a = al * (0.35 + 0.65 * env);
      if (a <= 0.01) return;
      ctx.strokeStyle = rgba(c, a * 0.7);
      ctx.lineWidth = rad * 1.15;
      ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x1, y1); ctx.stroke();
      ctx.fillStyle = rgba(TH.ink ? c : '#ffffff', Math.min(1, a * 1.15));
      ctx.beginPath(); ctx.arc(x1, y1, rad, 0, TAU); ctx.fill();
    };
    const drawArr = (L, maxN, dual, rad, al, c) => {
      const count = Math.min(maxN, (L.length / 4) | 0);
      for (let i = 0; i < count; i++) {
        const ax = L[4 * i], ay = L[4 * i + 1], bx = L[4 * i + 2], by = L[4 * i + 3];
        if (Math.hypot(bx - ax, by - ay) < 18) continue;
        const ph = (i * 0.371) % 1;
        const u1 = (t * spd + ph) % 1;
        pulseSeg(ax, ay, bx, by, u1, 0.14, rad, al, c);
        if (dual) {
          const u2 = (t * spd * 0.82 + ph + 0.52) % 1;
          pulseSeg(bx, by, ax, ay, u2, 0.11, rad * 0.85, al * 0.72, c);
        }
      }
    };
    if (FH.length) drawArr(FH, 55, true, 1.75, 0.88, col);
    if (FS.length) drawArr(FS, 40, false, 1.45, 0.62, col);
    if (LINES > 0.008 && this.edges && this.edges.length) {
      const E = this.edges, maxAmb = 36, step = Math.max(1, Math.floor(E.length / maxAmb));
      const ambA = Math.min(0.62, 0.18 + LINES * 0.55);
      for (let i = 0, drawn = 0; i < E.length && drawn < maxAmb; i += step) {
        const a = E[i][0], b = E[i][1];
        if (!a || !b || a === this.hubNode || b === this.hubNode) continue;
        if ((a.v ?? 1) < 0.3 || (b.v ?? 1) < 0.3) continue;
        if (Math.hypot(b.px - a.px, b.py - a.py) < 28) continue;
        const u = (t * spd * 0.62 + (i * 0.6180339) % 1) % 1;
        pulseSeg(a.px, a.py, b.px, b.py, u, 0.12, 1.25, ambA * (0.45 + 0.55 * ((a.pn + b.pn) * 0.5)), colAmb);
        drawn++;
      }
    }
    ctx.restore();
  }
  drawMiniBlackHole(wx, wy, wz, x, y, pr, col, seed, t, depthA, isHov, TH, Cy, Sy, Cp, Sp, pj) {
    const ctx = this.ctx, thin = (w) => Math.max(w, 1 / (this.dpr || 1));
    const bhR = Math.max(4.2, pr * 0.62);
    const breath = 0.92 + 0.08 * Math.sin(t * 0.0024 + hash(seed + '~bhb') * TAU);
    const swirl = t * (0.0021 + 0.0014 * hash(seed + '~bhs')) + hash(seed + '~bhp') * TAU;
    const axTilt = (hash(seed + '~tx') - 0.5) * 0.72, azTilt = (hash(seed + '~tz') - 0.5) * 0.72;
    const cTx = Math.cos(axTilt), sTx = Math.sin(axTilt), cTz = Math.cos(azTilt), sTz = Math.sin(azTilt);
    const toWorld = (ux, uy, uz) => {
      const y1 = uy * cTx - uz * sTx, z1 = uy * sTx + uz * cTx;
      return [ux * cTz - y1 * sTz, ux * sTz + y1 * cTz, z1];
    };
    const toCam = (vx, vy, vz) => {
      const x1 = vx * Cy + vz * Sy, z1 = -vx * Sy + vz * Cy;
      return [x1, vy * Cp - z1 * Sp, vy * Sp + z1 * Cp];
    };
    // Build orthonormal 3D disk basis (e1, e2) and polar axis (eN) projected into camera space
    const wE1 = toWorld(1, 0, 0), wE2 = toWorld(0, 0, 1), wN = toWorld(0, 1, 0);
    const cE1 = toCam(wE1[0], wE1[1], wE1[2]);
    const cE2 = toCam(wE2[0], wE2[1], wE2[2]);
    const cN = toCam(wN[0], wN[1], wN[2]);
    // Ensure disk screen-space basis is aligned so +v points toward camera (front half) and -v points away (back half)
    // Project camera-forward (0,0,-1) onto disk plane (e1,e2) -> direction of front half in disk coords
    const f1 = -cE1[2], f2 = -cE2[2], fLen = Math.hypot(f1, f2);
    let uX, uY, vX, vY;
    if (fLen > 1e-4) {
      const a = f1 / fLen, b = f2 / fLen;
      // Front axis in disk plane: F = a*e1 + b*e2; side axis: S = -b*e1 + a*e2
      uX = (-b * cE1[0] + a * cE2[0]) * bhR;
      uY = (-b * cE1[1] + a * cE2[1]) * bhR;
      vX = (a * cE1[0] + b * cE2[0]) * bhR;
      vY = (a * cE1[1] + b * cE2[1]) * bhR;
    } else {
      uX = cE1[0] * bhR; uY = cE1[1] * bhR;
      vX = cE2[0] * bhR; vY = cE2[1] * bhR;
    }
    const boost = isHov ? 1.32 : 1.0;
    const hotCol = TH.ink ? col : '#fff7e6';
    const warmCol = TH.ink ? col : '#ffd28a';
    // Helper: draw either back half (wantFront=false) or front half (wantFront=true) of volumetric 3D accretion disk
    const drawVolumetricDisk = (wantFront) => {
      ctx.save();
      ctx.translate(x, y);
      ctx.transform(uX, uY, vX, vY, 0, 0);
      // Clip to back (y <= 0.15) or front (y >= -0.08) in disk space
      ctx.beginPath();
      if (wantFront) ctx.rect(-4.2, -0.06, 8.4, 4.3);
      else ctx.rect(-4.2, -4.25, 8.4, 4.4);
      ctx.clip();
      ctx.globalCompositeOperation = TH.ink ? 'source-over' : 'lighter';
      // 1. Soft volumetric plasma cloud base
      const gBase = ctx.createRadialGradient(0, 0, 1.02, 0, 0, 3.65);
      gBase.addColorStop(0, rgba(hotCol, 0.0));
      gBase.addColorStop(0.08, rgba(hotCol, (wantFront ? 0.92 : 0.65) * boost * depthA));
      gBase.addColorStop(0.24, rgba(warmCol, (wantFront ? 0.64 : 0.44) * boost * depthA));
      gBase.addColorStop(0.52, rgba(col, (wantFront ? 0.42 : 0.28) * boost * depthA));
      gBase.addColorStop(0.82, rgba(col, (wantFront ? 0.14 : 0.09) * boost * depthA));
      gBase.addColorStop(1, rgba(col, 0));
      ctx.fillStyle = gBase;
      ctx.beginPath(); ctx.arc(0, 0, 3.65, 0, TAU); ctx.fill();
      // 2. Relativistic Doppler beaming (approaching side hotter & brighter)
      const gDop = ctx.createRadialGradient(-1.35, 0.25, 0.2, -1.1, 0.15, 2.3);
      gDop.addColorStop(0, rgba(hotCol, (wantFront ? 0.62 : 0.35) * boost * depthA));
      gDop.addColorStop(0.5, rgba(col, (wantFront ? 0.26 : 0.14) * boost * depthA));
      gDop.addColorStop(1, rgba(col, 0));
      ctx.fillStyle = gDop;
      ctx.beginPath(); ctx.arc(0, 0, 3.5, 0, TAU); ctx.fill();
      // 3. Swirling turbulent spiral plasma filaments rotating continuously
      ctx.save();
      ctx.rotate(swirl);
      ctx.lineCap = 'round';
      const filN = pr >= 10 ? 18 : 12;
      for (let k = 0; k < filN; k++) {
        const rf = 1.18 + hash(`${seed}~fr${k}`) * 2.1;
        const a0 = (k / filN) * TAU + hash(`${seed}~fa${k}`) * 0.7;
        const span = 0.55 + hash(`${seed}~fl${k}`) * 0.95;
        const hot = rf < 1.65;
        const fade = Math.max(0.15, 1 - (rf - 1.1) / 2.4);
        ctx.strokeStyle = rgba(hot ? hotCol : col, (wantFront ? 0.55 : 0.34) * fade * boost * depthA);
        ctx.lineWidth = hot ? 0.13 : 0.19;
        ctx.beginPath();
        ctx.arc(0, 0, rf, a0, a0 + span);
        ctx.stroke();
      }
      // 4. Tiny infalling plasma embers spiralling inward
      const embN = pr >= 10 ? 12 : 7;
      for (let k = 0; k < embN; k++) {
        const ph = (t * 0.00055 * (0.7 + 0.6 * hash(`${seed}~es${k}`)) + hash(`${seed}~ep${k}`)) % 1;
        const er = 3.2 - ph * 2.05;
        const ea = hash(`${seed}~ea${k}`) * TAU + ph * 4.5;
        ctx.fillStyle = rgba(ph > 0.65 ? hotCol : col, Math.sin(ph * Math.PI) * (wantFront ? 0.85 : 0.45) * depthA);
        ctx.beginPath(); ctx.arc(Math.cos(ea) * er, Math.sin(ea) * er, 0.08 + 0.06 * ph, 0, TAU); ctx.fill();
      }
      ctx.restore();
      ctx.restore();
    };
    ctx.save();
    // 1. Deep volumetric gravitational lensing halo behind
    ctx.globalCompositeOperation = TH.ink ? 'source-over' : 'lighter';
    const auraR = bhR * (isHov ? 4.0 : 3.3) * breath;
    const gAura = ctx.createRadialGradient(x, y, bhR * 0.85, x, y, auraR);
    gAura.addColorStop(0, rgba(col, (isHov ? 0.48 : 0.3) * depthA));
    gAura.addColorStop(0.35, rgba(col, (isHov ? 0.2 : 0.11) * depthA));
    gAura.addColorStop(1, rgba(col, 0));
    ctx.fillStyle = gAura;
    ctx.beginPath(); ctx.arc(x, y, auraR, 0, TAU); ctx.fill();
    // 2. Subtle relativistic polar plasma wisps along true 3D spin axis
    const pLen = bhR * (isHov ? 3.8 : 2.9) * breath;
    const pMag = Math.hypot(cN[0], cN[1]);
    if (pMag > 0.15) {
      const pnx = cN[0] / pMag, pny = cN[1] / pMag;
      const sx = -pny, sy = pnx;
      for (let dir = -1; dir <= 1; dir += 2) {
        const ex = x + pnx * dir * pLen * pMag, ey = y + pny * dir * pLen * pMag;
        const gJet = ctx.createLinearGradient(x, y, ex, ey);
        gJet.addColorStop(0, rgba(hotCol, 0.36 * depthA));
        gJet.addColorStop(0.35, rgba(col, 0.2 * depthA));
        gJet.addColorStop(1, rgba(col, 0));
        ctx.fillStyle = gJet;
        ctx.beginPath();
        ctx.moveTo(x + sx * bhR * 0.16, y + sy * bhR * 0.16);
        ctx.lineTo(ex + sx * bhR * 0.65, ey + sy * bhR * 0.65);
        ctx.lineTo(ex - sx * bhR * 0.65, ey - sy * bhR * 0.65);
        ctx.lineTo(x - sx * bhR * 0.16, y - sy * bhR * 0.16);
        ctx.closePath();
        ctx.fill();
      }
    }
    // 3. Back half of 3D volumetric swirling accretion disk
    drawVolumetricDisk(false);
    // 4. Gravitationally lensed upper & lower Einstein light arches (Gargantua signature bend)
    const archR = bhR * 1.38;
    const gArch = ctx.createRadialGradient(x, y, bhR * 0.94, x, y, archR * 1.28);
    gArch.addColorStop(0, rgba(hotCol, 0.85 * boost * depthA));
    gArch.addColorStop(0.32, rgba(warmCol, 0.52 * boost * depthA));
    gArch.addColorStop(0.68, rgba(col, 0.24 * boost * depthA));
    gArch.addColorStop(1, rgba(col, 0));
    ctx.fillStyle = gArch;
    ctx.beginPath(); ctx.arc(x, y, archR * 1.28, 0, TAU); ctx.fill();
    // 5. Pitch-black Event Horizon shadow with soft anti-aliased edge
    ctx.globalCompositeOperation = 'source-over';
    ctx.globalAlpha = 1;
    const gCore = ctx.createRadialGradient(x, y, bhR * 0.78, x, y, bhR * 1.04);
    gCore.addColorStop(0, '#000002');
    gCore.addColorStop(0.86, '#010206');
    gCore.addColorStop(1, 'rgba(1,2,6,0)');
    ctx.fillStyle = gCore;
    ctx.beginPath(); ctx.arc(x, y, bhR * 1.04, 0, TAU); ctx.fill();
    // 6. Razor-sharp glowing inner Photon Ring (Einstein ring)
    ctx.globalCompositeOperation = TH.ink ? 'source-over' : 'lighter';
    ctx.strokeStyle = rgba(hotCol, (isHov ? 0.98 : 0.88) * depthA);
    ctx.lineWidth = thin(1.25);
    ctx.beginPath(); ctx.arc(x, y, bhR * 1.01, 0, TAU); ctx.stroke();
    // 7. Front half of 3D volumetric accretion disk blazing across the dark horizon
    drawVolumetricDisk(true);
    // 8. Subtle horizontal anamorphic lens flare on hover or close-up
    if (isHov || bhR >= 9) {
      const flW = bhR * (isHov ? 4.4 : 3.0);
      const gFl = ctx.createLinearGradient(x - flW, y, x + flW, y);
      gFl.addColorStop(0, rgba(col, 0));
      gFl.addColorStop(0.42, rgba(col, (isHov ? 0.3 : 0.14) * depthA));
      gFl.addColorStop(0.5, rgba(hotCol, (isHov ? 0.55 : 0.24) * depthA));
      gFl.addColorStop(0.58, rgba(col, (isHov ? 0.3 : 0.14) * depthA));
      gFl.addColorStop(1, rgba(col, 0));
      ctx.fillStyle = gFl;
      ctx.fillRect(x - flW, y - Math.max(0.8, bhR * 0.08), flW * 2, Math.max(1.6, bhR * 0.16));
    }
    ctx.restore();
  }
  drawAnimatedPlanet(wx, wy, wz, x, y, pr, col, seed, t, depthA, isHov, TH, Cy, Sy, Cp, Sp, pj) {
    const ctx = this.ctx, thin = (w) => Math.max(w, 1 / (this.dpr || 1));
    const breath = 0.88 + 0.12 * Math.sin(t * 0.0022 + hash(seed + '~br') * TAU);
    const spinA = t * (0.00055 + 0.00045 * hash(seed + '~sp')) + hash(seed + '~p0') * TAU;
    const axTilt = (hash(seed + '~tx') - 0.5) * 0.85, azTilt = (hash(seed + '~tz') - 0.5) * 0.85;
    const cTx = Math.cos(axTilt), sTx = Math.sin(axTilt), cTz = Math.cos(azTilt), sTz = Math.sin(azTilt);
    // Transform a local planet-space vector (ux,uy,uz) to world space then camera view space
    const toWorld = (ux, uy, uz) => {
      const y1 = uy * cTx - uz * sTx, z1 = uy * sTx + uz * cTx;
      return [ux * cTz - y1 * sTz, ux * sTz + y1 * cTz, z1];
    };
    const toCam = (vx, vy, vz) => {
      const x1 = vx * Cy + vz * Sy, z1 = -vx * Sy + vz * Cy;
      return [x1, vy * Cp - z1 * Sp, vy * Sp + z1 * Cp];
    };
    // Center depth in camera space (smaller z2 = closer to camera)
    const cCam = toCam(wx, wy, wz), cz0 = cCam[2];
    // Real 3D light direction pointing from planet toward central black hole (0,0,0)
    const wLen = Math.hypot(wx, wy, wz) || 1;
    const lCam = toCam(-wx / wLen, -wy / wLen, -wz / wLen);
    const lx = lCam[0], ly = lCam[1], lz = lCam[2];
    // World radius corresponding to screen radius pr
    const pC = pj(wx, wy, wz), sScale = pC.s > 1e-4 ? pC.s : 0.25;
    const wR = pr / sScale;
    const ringSpin = t * (0.00042 + 0.0003 * hash(seed + '~rs')) + hash(seed + '~rp') * TAU;
    // Precompute 3D ring points & orbiting ring particles + 2 moons
    const RSEG = 36, rIn = wR * 1.55, rOut = wR * 2.25;
    const rPtsIn = [], rPtsOut = [];
    for (let k = 0; k <= RSEG; k++) {
      const a = (k / RSEG) * TAU;
      const ca = Math.cos(a), sa = Math.sin(a);
      const w1 = toWorld(ca * rIn, 0, sa * rIn), p1 = pj(wx + w1[0], wy + w1[1], wz + w1[2]);
      const z1 = toCam(wx + w1[0], wy + w1[1], wz + w1[2])[2];
      rPtsIn.push({ x: p1.x, y: p1.y, back: z1 > cz0 });
      const w2 = toWorld(ca * rOut, 0, sa * rOut), p2 = pj(wx + w2[0], wy + w2[1], wz + w2[2]);
      const z2 = toCam(wx + w2[0], wy + w2[1], wz + w2[2])[2];
      rPtsOut.push({ x: p2.x, y: p2.y, back: z2 > cz0 });
    }
    const ringDust = [];
    const dustN = pr >= 11 ? 26 : 16;
    for (let k = 0; k < dustN; k++) {
      const rf = 1.48 + hash(`${seed}~dr${k}`) * 0.88;
      const a = (k / dustN) * TAU + ringSpin * (1.5 / rf) + hash(`${seed}~da${k}`) * 0.4;
      const wv = toWorld(Math.cos(a) * wR * rf, (hash(`${seed}~dy${k}`) - 0.5) * wR * 0.08, Math.sin(a) * wR * rf);
      const pv = pj(wx + wv[0], wy + wv[1], wz + wv[2]);
      const zv = toCam(wx + wv[0], wy + wv[1], wz + wv[2])[2];
      ringDust.push({ x: pv.x, y: pv.y, back: zv > cz0, sz: 0.7 + hash(`${seed}~ds${k}`) * 1.1, br: 0.45 + 0.55 * hash(`${seed}~db${k}`) });
    }
    const moons = [];
    for (let mi = 0; mi < 2; mi++) {
      const mRad = wR * (mi === 0 ? 2.65 : 3.25);
      const mA = t * (mi === 0 ? 0.0011 : -0.00072) * (0.8 + 0.4 * hash(`${seed}~ms${mi}`)) + hash(`${seed}~ma${mi}`) * TAU;
      const mInc = mi === 0 ? 0.15 : -0.55;
      const lx0 = Math.cos(mA) * mRad, lz0 = Math.sin(mA) * mRad;
      const wv = toWorld(lx0, -lz0 * Math.sin(mInc), lz0 * Math.cos(mInc));
      const pv = pj(wx + wv[0], wy + wv[1], wz + wv[2]);
      const zv = toCam(wx + wv[0], wy + wv[1], wz + wv[2])[2];
      moons.push({ x: pv.x, y: pv.y, back: zv > cz0, r: Math.max(1.2, pr * (mi === 0 ? 0.17 : 0.13)) });
    }
    const drawRingHalf = (wantBack) => {
      ctx.save();
      ctx.globalCompositeOperation = TH.ink ? 'source-over' : 'lighter';
      const drawCurve = (pts, c, lw, al) => {
        ctx.strokeStyle = rgba(c, al); ctx.lineWidth = lw;
        for (let k = 0; k < RSEG; k++) {
          if (pts[k].back !== wantBack && pts[k + 1].back !== wantBack) continue;
          ctx.beginPath(); ctx.moveTo(pts[k].x, pts[k].y); ctx.lineTo(pts[k + 1].x, pts[k + 1].y); ctx.stroke();
        }
      };
      drawCurve(rPtsIn, col, Math.max(1.0, pr * 0.13), (wantBack ? 0.36 : 0.62) * (isHov ? 1.35 : 1) * depthA);
      drawCurve(rPtsOut, TH.ink ? col : '#fffaf0', Math.max(0.65, pr * 0.07), (wantBack ? 0.2 : 0.36) * (isHov ? 1.35 : 1) * depthA);
      // Animated orbiting ring particles
      for (const d of ringDust) {
        if (d.back !== wantBack) continue;
        ctx.fillStyle = rgba(d.br > 0.72 && !TH.ink ? '#fffaf0' : col, (wantBack ? 0.42 : 0.82) * d.br * depthA);
        ctx.beginPath(); ctx.arc(d.x, d.y, d.sz * Math.max(0.6, pr / 14), 0, TAU); ctx.fill();
      }
      // Orbiting 3D moons
      for (const m of moons) {
        if (m.back !== wantBack) continue;
        ctx.fillStyle = rgba(TH.ink ? col : '#ffffff', (wantBack ? 0.52 : 0.95) * depthA);
        ctx.beginPath(); ctx.arc(m.x, m.y, m.r, 0, TAU); ctx.fill();
      }
      ctx.restore();
    };
    ctx.save();
    // 1. Tight breathing atmosphere glow behind
    ctx.globalCompositeOperation = TH.ink ? 'source-over' : 'lighter';
    const atmoR = pr * (isHov ? 1.78 : 1.48) * breath;
    const gAtmo = ctx.createRadialGradient(x, y, pr * 0.78, x, y, atmoR);
    gAtmo.addColorStop(0, rgba(col, (isHov ? 0.5 : 0.3) * depthA * breath));
    gAtmo.addColorStop(1, rgba(col, 0));
    ctx.fillStyle = gAtmo;
    ctx.beginPath(); ctx.arc(x, y, atmoR, 0, TAU); ctx.fill();
    // 2. Back half of 3D rotating rings + moons behind planet
    drawRingHalf(true);
    // 3. Solid 3D shaded sphere body lit dynamically from central black hole
    ctx.globalCompositeOperation = 'source-over';
    const hlX = x + lx * pr * 0.42, hlY = y + ly * pr * 0.42;
    const gSph = ctx.createRadialGradient(hlX, hlY, pr * 0.06, x, y, pr);
    gSph.addColorStop(0, TH.ink ? col : '#fffaf0');
    gSph.addColorStop(0.32, col);
    gSph.addColorStop(0.76, rgba(col, 0.48));
    gSph.addColorStop(1, '#04060d');
    ctx.globalAlpha = Math.min(1, 0.98 * depthA);
    ctx.fillStyle = gSph;
    ctx.beginPath(); ctx.arc(x, y, pr, 0, TAU); ctx.fill();
    // 4. True 3D spinning latitude bands & storm ovals projected on the sphere surface
    ctx.save();
    ctx.beginPath(); ctx.arc(x, y, pr * 0.98, 0, TAU); ctx.clip();
    const lats = [-0.62, -0.26, 0.08, 0.42, 0.72];
    for (let li = 0; li < lats.length; li++) {
      const lat = lats[li], cLat = Math.cos(lat), sLat = Math.sin(lat);
      ctx.strokeStyle = rgba(li % 2 === 0 ? '#ffffff' : '#03050a', (li % 2 === 0 ? 0.2 : 0.28) * depthA);
      ctx.lineWidth = Math.max(0.8, pr * 0.13);
      let pen = false;
      ctx.beginPath();
      for (let s = 0; s <= 24; s++) {
        const lon = (s / 24) * TAU + spinA;
        const wv = toWorld(cLat * Math.cos(lon), sLat, cLat * Math.sin(lon));
        const cv = toCam(wv[0], wv[1], wv[2]);
        if (cv[2] <= 0.05) {
          const sx = x + cv[0] * pr, sy = y + cv[1] * pr;
          if (!pen) { ctx.moveTo(sx, sy); pen = true; } else ctx.lineTo(sx, sy);
        } else pen = false;
      }
      ctx.stroke();
    }
    // 3D rotating cloud/continent patches on the sphere
    for (let ci = 0; ci < 4; ci++) {
      const lat = (hash(`${seed}~cl${ci}`) - 0.5) * 1.4, lon = hash(`${seed}~cn${ci}`) * TAU + spinA;
      const wv = toWorld(Math.cos(lat) * Math.cos(lon), Math.sin(lat), Math.cos(lat) * Math.sin(lon));
      const cv = toCam(wv[0], wv[1], wv[2]);
      if (cv[2] < -0.05) {
        const fore = Math.min(1, -cv[2]);
        ctx.fillStyle = rgba(ci % 2 === 0 ? '#ffffff' : col, 0.34 * fore * depthA);
        ctx.beginPath();
        ctx.ellipse(x + cv[0] * pr, y + cv[1] * pr, pr * (0.24 * fore + 0.06), pr * 0.14, 0, 0, TAU);
        ctx.fill();
      }
    }
    // 3D night-side terminator shadow opposite to light direction
    const shX = x - lx * pr * 0.55, shY = y - ly * pr * 0.55;
    const gShad = ctx.createRadialGradient(hlX, hlY, pr * 0.45, shX, shY, pr * 1.35);
    gShad.addColorStop(0, 'rgba(0,0,0,0)');
    gShad.addColorStop(0.65, 'rgba(3,5,12,0.28)');
    gShad.addColorStop(1, 'rgba(2,4,10,0.82)');
    ctx.fillStyle = gShad;
    ctx.beginPath(); ctx.arc(x, y, pr, 0, TAU); ctx.fill();
    ctx.restore();
    // 5. Crisp atmosphere rim highlight
    ctx.globalCompositeOperation = TH.ink ? 'source-over' : 'lighter';
    ctx.strokeStyle = rgba(TH.ink ? col : '#ffffff', (isHov ? 0.72 : 0.36) * depthA);
    ctx.lineWidth = thin(1);
    ctx.beginPath(); ctx.arc(x, y, pr, 0, TAU); ctx.stroke();
    // 6. Front half of 3D rotating rings + moons passing in front of planet
    drawRingHalf(false);
    ctx.restore();
  }
  drawStarSystems(t, W, H, TH, Cy, Sy, Cp, Sp, pj) {
    const ctx = this.ctx, systems = this.starSystems;
    if (!systems || !systems.length) return;
    const thin = (w) => Math.max(w, 1 / (this.dpr || 1));
    const ob = settingOf(this.plugin.settings, 'orbitBright') / 100;
    if (this.starShells && this.starShells.length && ob > 0.01) {
      ctx.save();
      ctx.globalCompositeOperation = TH.ink ? 'source-over' : 'lighter';
      ctx.strokeStyle = TH.ink ? C.text : (TH.acc || '#ffffff');
      ctx.lineWidth = thin(1);
      ctx.setLineDash([4, 6]);
      ctx.globalAlpha = Math.min(1, 0.055 * ob * (TH.ink ? PAPER.orbit : 1));
      for (const sh of this.starShells) {
        ctx.beginPath();
        for (let a = 0; a <= 120; a++) {
          const th = (a / 120) * TAU, x0 = Math.cos(th) * sh.r, z0 = Math.sin(th) * sh.r, y1 = -z0 * sh.si, z1 = z0 * sh.ci;
          const p = pj(x0 * sh.ca + z1 * sh.sa, y1, -x0 * sh.sa + z1 * sh.ca);
          if (a) ctx.lineTo(p.x, p.y); else ctx.moveTo(p.x, p.y);
        }
        ctx.stroke();
      }
      ctx.setLineDash([]);
      ctx.restore();
    }
    const order = systems.slice().sort((a, b) => a.pn - b.pn);
    const mono = this.mono();
    const msStyle = settingOf(this.plugin.settings, 'multiStarStyle') || 'blackhole';
    for (const sys of order) {
      if (sys.ps <= 0) continue;
      const x = sys.px, y = sys.py, sr = Math.min(64, Math.max(5, sys.sr));
      if (x < -sr * 5 || x > W + sr * 5 || y < -sr * 5 || y > H + sr * 5) continue;
      const isHov = this.hoverStar === sys;
      const col = TH.ink ? inkOf(sys.color) : sys.color;
      const depthA = 0.55 + 0.45 * Math.max(0, Math.min(1, sys.pn));
      const drawAsBH = msStyle === 'blackhole';
      const drawAsPlanet = msStyle === 'planet' || (msStyle === 'mixed' && sys.kind === 'planet');
      ctx.save();
      if (drawAsBH) {
        const pr = Math.min(28, Math.max(9, sr * 0.85));
        this.drawMiniBlackHole(sys.cx, sys.cy, sys.cz, x, y, pr, col, sys.name, t, depthA, isHov, TH, Cy, Sy, Cp, Sp, pj);
      } else if (drawAsPlanet) {
        const pr = Math.min(28, Math.max(9, sr * 0.85));
        this.drawAnimatedPlanet(sys.cx, sys.cy, sys.cz, x, y, pr, col, sys.name, t, depthA, isHov, TH, Cy, Sy, Cp, Sp, pj);
      } else {
        ctx.globalCompositeOperation = TH.ink ? 'source-over' : 'lighter';
        // Outer soft corona
        const cr = sr * (isHov ? 3.8 : 3.2);
        const gOut = ctx.createRadialGradient(x, y, 0, x, y, cr);
        gOut.addColorStop(0, rgba(col, (isHov ? 0.55 : 0.36) * depthA));
        gOut.addColorStop(0.4, rgba(col, (isHov ? 0.22 : 0.12) * depthA));
        gOut.addColorStop(1, rgba(col, 0));
        ctx.fillStyle = gOut;
        ctx.beginPath(); ctx.arc(x, y, cr, 0, TAU); ctx.fill();
        // Inner hot plasma halo
        const ir = sr * (isHov ? 1.55 : 1.35);
        const gIn = ctx.createRadialGradient(x, y, 0, x, y, ir);
        gIn.addColorStop(0, rgba('#ffffff', 0.96 * depthA));
        gIn.addColorStop(0.38, rgba(col, 0.78 * depthA));
        gIn.addColorStop(1, rgba(col, 0));
        ctx.fillStyle = gIn;
        ctx.beginPath(); ctx.arc(x, y, ir, 0, TAU); ctx.fill();
        // Crisp bright photosphere core
        ctx.fillStyle = TH.ink ? col : '#ffffff';
        ctx.globalAlpha = 0.94 * depthA;
        ctx.beginPath(); ctx.arc(x, y, Math.max(2.4, sr * 0.42), 0, TAU); ctx.fill();
        // Subtle 4-ray diffraction spikes
        if (sr >= 6 || isHov) {
          const spLen = sr * (isHov ? 2.6 : 1.9);
          ctx.strokeStyle = rgba(col, (isHov ? 0.55 : 0.28) * depthA);
          ctx.lineWidth = thin(1);
          ctx.beginPath();
          ctx.moveTo(x - spLen, y); ctx.lineTo(x + spLen, y);
          ctx.moveTo(x, y - spLen * 0.75); ctx.lineTo(x, y + spLen * 0.75);
          ctx.stroke();
        }
      }
      // Hover selection ring
      const dispR = drawAsPlanet || drawAsBH ? Math.min(28, Math.max(9, sr * 0.85)) : sr;
      sys.hitR = Math.max(18, dispR * 1.35);
      if (isHov) {
        ctx.strokeStyle = rgba('#ffffff', 0.78);
        ctx.lineWidth = thin(1.3);
        ctx.beginPath(); ctx.arc(x, y, dispR * 1.35 + 4, 0, TAU); ctx.stroke();
      }
      ctx.restore();
      // Folder name & note count label
      if (!this.look && !this.fr) {
        ctx.save();
        ctx.textAlign = 'center';
        const ly = y + dispR * 1.05 + 16;
        ctx.font = `${isHov ? 11.5 : 10.5}px ${mono}`;
        ctx.fillStyle = rgba(isHov ? '#ffffff' : C.text, isHov ? 0.96 : 0.72 * depthA);
        ctx.fillText(sys.name.toUpperCase(), x, ly);
        ctx.font = `9px ${mono}`;
        ctx.fillStyle = rgba(isHov ? C.sand : C.faint, isHov ? 0.92 : 0.62 * depthA);
        const subMeta = sys.kind === 'planet' ? `${sys.count} NOTES · PLANET` : `${sys.count} NOTES · ${sys.subCount} ORBITS`;
        ctx.fillText(isHov ? `${sys.count} NOTES · CLICK TO DIVE` : subMeta, x, ly + 13);
        ctx.restore();
      }
    }
  }
  drawSpecks(W, H, query, foc) {
    const ctx = this.ctx, nodes = this.nodes, hubNode = this.hubNode, DK = this.dK, DO = this.dOrd, M = nodes.length, kk = this.k, ink = this.theme().ink;
    let pal = ink ? this.palette.map(inkOf) : this.palette, DC = this.dCnt;
    let pairs = null;
    if (this.pcS() >= 0) {
      pal = pal.slice(); pairs = new Map();
      for (let k = 0; k < M; k++) { const n = nodes[k]; if (n.colW && n.ciW >= 0) { const pk = n.ciW * 4096 + n.ci; if (!pairs.has(pk)) { pairs.set(pk, pal.length); pal.push(this.pcMix(n.ciW, n.ci, ink)); } } }
      if (DC.length < pal.length * 8 + 2) DC = this.dCnt = new Int32Array(pal.length * 8 + 2);
    }
    const NB = pal.length * 8;
    const ds = Math.sqrt(this.planetScale());
    const cap = Math.min(4, (3 - 1.4 * Math.max(0, Math.min(1, Math.log(this.zoom || 1) / Math.log(16)))) * ds);
    DC.fill(0);
    for (let k = 0; k < M; k++) {
      const n = nodes[k], px = n.px, py = n.py;
      if (n.pl || n.v < 0.02 || n === hubNode || px < -4 || py < -4 || px > W + 4 || py > H + 4) { DK[k] = -1; continue; }
      let a = (0.28 + 0.56 * n.pn) * n.v;
      const r0 = (SPECK * n.ps * ds) / kk;
      const rq = Math.min(cap, Math.max(1, r0)) / 2;
      if (px + rq < 0 || py + rq < 0 || px - rq > W || py - rq > H) { DK[k] = -1; continue; }
      if (r0 < 1) a *= 0.45 + 0.55 * r0;
      if (query && !n.m) a *= 0.3;
      if (foc !== -2 && n.ring !== foc) a *= 0.25;
      const lv = Math.floor(a * 8), key = (pairs && n.colW && n.ciW >= 0 ? pairs.get(n.ciW * 4096 + n.ci) : n.ci) * 8 + (lv > 7 ? 7 : lv); DK[k] = key; DC[key + 1]++;
    }
    for (let k = 1; k <= NB; k++) DC[k] += DC[k - 1];
    for (let k = 0; k < M; k++) if (DK[k] >= 0) DO[DC[DK[k]]++] = k;
    const D = this.dotsGL();
    if (D && this.dotsCov(D.G, ctx.canvas.width, ctx.canvas.height)) {
      D.o = 0; D.ov.length = 0; D.sk.length = 0; D.open = true;
      const dp = D.dp, TS = 32, tw = Math.ceil(ctx.canvas.width / TS) + 1, th = Math.ceil(ctx.canvas.height / TS) + 1;
      const TM = this.dqT && this.dqT.length >= tw * th ? this.dqT : (this.dqT = new Uint8Array(tw * th)), TL = this.dqTL || (this.dqTL = []);
      let F = D.F, o = 0;
      for (let key = 0, s = 0; key < NB; key++) {
        const e = DC[key];
        if (e === s) continue;
        const v = this.dotRGB(pal[key >> 3], 3), al = (((key & 7) + 0.5) / 8) * v[3];
        D.o = o; this.dotsRoom(D, e - s); F = D.F;
        const s0 = o / 9;
        TL.length = 0;
        for (let j = s; j < e; j++) {
          const n = nodes[DO[j]], r = Math.min(cap, Math.max(1, (SPECK * n.ps * ds) / kk)), x = (n.px - r / 2) * dp, y = (n.py - r / 2) * dp, z = r * dp;
          F[o] = x; F[o + 1] = y; F[o + 2] = z; F[o + 3] = 3; F[o + 4] = 0; F[o + 5] = 1; F[o + 6] = 1; F[o + 7] = 1; F[o + 8] = 1; o += 9;
          const c0 = Math.max(0, Math.floor((x - 1) / TS)), c1 = Math.min(tw - 1, Math.floor((x + z + 1) / TS)), r0 = Math.max(0, Math.floor((y - 1) / TS)), r1 = Math.min(th - 1, Math.floor((y + z + 1) / TS));
          for (let rr = r0; rr <= r1; rr++) for (let cc = c0; cc <= c1; cc++) { const t = rr * tw + cc; if (!TM[t]) { TM[t] = 1; TL.push(t); } }
        }
        D.o = o; this.dotsRoom(D, TL.length); F = D.F;
        const m0 = o / 9;
        for (let i = 0; i < TL.length; i++) {
          const t = TL[i]; TM[t] = 0;
          F[o] = (t % tw) * TS; F[o + 1] = ((t / tw) | 0) * TS; F[o + 2] = TS; F[o + 3] = 4; F[o + 4] = 0; F[o + 5] = v[0]; F[o + 6] = v[1]; F[o + 7] = v[2]; F[o + 8] = al; o += 9;
        }
        D.sk.push(s0, m0, o / 9);
        s = e;
      }
      D.o = o;
      return;
    }
    for (let key = 0, s = 0; key < NB; key++) {
      const e = DC[key];
      if (e === s) continue;
      ctx.fillStyle = pal[key >> 3]; ctx.globalAlpha = ((key & 7) + 0.5) / 8; ctx.beginPath();
      for (let j = s; j < e; j++) { const n = nodes[DO[j]], r = Math.min(cap, Math.max(1, (SPECK * n.ps * ds) / kk)); ctx.rect(n.px - r / 2, n.py - r / 2, r, r); }
      ctx.fill(); s = e;
    }
    ctx.globalAlpha = 1;
  }
  drawPlanets(t, now, foc, hover, shown, hideMoons, moonP, prox) {
    const ctx = this.ctx, W = this.W, H = this.H, q = this.query, big = this.big, HB = this.plugin.hub;
    const feat = HB.allFeatured(), halos = HB.allHalos(), top = this.topNames(), PL = this.plist;
    const cl = (x) => (x < 0 ? 0 : x > 1 ? 1 : x), inFocus = (n) => foc === null || n.ring === foc;
    const TH = this.theme(), ink = TH.ink, gk = ink ? PAPER.glow : 1, dk = ink ? PAPER.dot : 1;
    PL.sort(byNear);
    const MO = moonP.length > 1 ? moonP.slice().sort((a, b) => a.p.near - b.p.near) : moonP;
    let mi = 0, font = '';
    const setFont = (f) => { if (f !== font) { ctx.font = f; font = f; } };
    const moonAt = (o) => { if (!hideMoons) { this.drawMoon(o.m, o.p, t, now, prox(o.p.x, o.p.y, 200, 30)); font = ''; } };
    const big60 = big ? 60 : Infinity;
    const LQ = this.lq || (this.lq = []); LQ.length = 0;
    let shownBox = null;
    const zm = this.zoom || 1, zg = zm > 3.2 ? (3.2 * Math.pow(zm / 3.2, 0.4)) / zm : 1;
    const zo = Math.max(0, Math.min(1, Math.log(zm / 0.15) / Math.log(4)));
    const sz = this.planetScale();
    const sv = this.sparse || 1, zs = (zm < 1 ? Math.pow(zm, -0.85 * (sv - 1)) : 1) * (1 + 0.35 * (sv - 1)) * sz, rmin = Math.max(0.7, 1.1 * (1 + 0.8 * (sv - 1)) * sz);
    this.pMaxPx = this.pMaxRun || rmin; this.pMaxRun = rmin;
    this.pBase = this.pBaseRun || 0; this.pBaseRun = 0; this.pWa = 1.232 * (1 + 0.35 * (sv - 1)) * sz; this.pWe = -0.85 * (sv - 1); this.pRmin = rmin;
    let near = null;
    const nnk = this.tgl('nearNames', !!settingOf(this.plugin.settings, 'nearNames')), lpk = this.tgl('openLoops', !!settingOf(this.plugin.settings, 'openLoops')), pS = this.pcS();
    const satOn = !!settingOf(this.plugin.settings, 'saturnRings'), satMin = Math.max(3, Math.round(+settingOf(this.plugin.settings, 'saturnMinLinks') || 6));
    const dofOn = !!settingOf(this.plugin.settings, 'dofBokeh'), dofS = dofOn ? (settingOf(this.plugin.settings, 'dofStrength') / 100) : 0;
    const hlMode = settingOf(this.plugin.settings, 'highlightMode') || 'off';
    const trSet = this.tracedSet || null;
    const filterOn = this.hasActiveFilter();
    const pinArr = this.plugin && this.plugin.settings && this.plugin.settings.pinnedNotes;
    const pinSet = Array.isArray(pinArr) && pinArr.length ? new Set(pinArr) : null;
    const hfOn = !!settingOf(this.plugin.settings, 'hoverFocus') && !this.look && !this.tour;
    const hfK = this.tgl('hoverFocusLive', !!(hfOn && hover));
    const hovAdj = hfOn && hover && hover.adj ? new Set(hover.adj) : null;
    if (lpk <= 0 && this.loopHold) { this.loopHold = false; this.workDue = true; }
    if (this.mouse.x >= 0 && !this.look && nnk > 0.002) {
      const mx = this.mouse.x, my = this.mouse.y, cand = [];
      for (const n of PL) { const d = (n.px - mx) ** 2 + (n.py - my) ** 2; if (d < 25600 && n.v >= 1) cand.push({ d, n }); }
      cand.sort((a, b) => a.d - b.d); near = new Set(cand.slice(0, 12).map((o) => o.n));
    }
    const D = this.dqOff > (this.lastT || 0) ? null : this.dotsGL();
    if (D && !D.open) { D.o = 0; D.ov.length = 0; D.sk.length = 0; }
    if (!D && this.dq && this.dq.open) this.dotsFlush(this.dq);
    const dp = D ? D.dp : 1;
    if (D) this.dotsRoom(D, PL.length * 10 + 64);
    const put = (x, y, s, k, w, c, al) => {
      if (!(al > 0) || !(s > 0)) return;
      const v = this.dotRGB(c, k), F = D.F, o = D.o;
      F[o] = x * dp; F[o + 1] = y * dp; F[o + 2] = s * dp; F[o + 3] = k; F[o + 4] = w * dp; F[o + 5] = v[0]; F[o + 6] = v[1]; F[o + 7] = v[2]; F[o + 8] = al * v[3]; D.o = o + 9;
    };
    const glow = (c, x, y, rad, al) => { if (D) put(x, y, rad, 0, 0, c, al); else { ctx.globalAlpha = al; ctx.drawImage(this.dotGlow(c), x - rad, y - rad, rad * 2, rad * 2); } };
    const disc = (c, x, y, rad, al) => { if (D) put(x, y, rad, 1, 0, c, al); else { ctx.fillStyle = c; ctx.globalAlpha = al; ctx.beginPath(); ctx.arc(x, y, rad, 0, TAU); ctx.fill(); } };
    const ringAt = (c, x, y, rad, lw, al) => { if (D) put(x, y, rad, 2, lw / 2, c, al); else { ctx.strokeStyle = c; ctx.globalAlpha = al; ctx.lineWidth = lw; ctx.beginPath(); ctx.arc(x, y, rad, 0, TAU); ctx.stroke(); } };
    const over = (x0, y0, x1, y1, fn) => { if (D) D.ov.push({ at: D.o / 9, x0: x0 * dp, y0: y0 * dp, x1: x1 * dp, y1: y1 * dp, fn }); else fn(); };
    for (let pi = 0; pi <= PL.length; pi++) {
      const n = PL[pi];
      while (mi < MO.length && (!n || MO[mi].p.near < n.pn)) {
        const o = MO[mi++];
        if (!D) { moonAt(o); continue; }
        if (hideMoons) continue;
        const mr = (o.m === this.hoverMoon ? 3.6 : 2.7) * Math.max(0.8, o.p.s / this.k), mR = mr * 7 + 2, sp = this.labelSprite(o.m.name, o.m.dim ? C.muted : C.sand), ly = o.p.y + 3 - sp.base;
        over(o.p.x - mR, Math.min(o.p.y - mR, ly), Math.max(o.p.x + mR, o.p.x + mr + 5 + sp.width / sp.dpr), Math.max(o.p.y + mR, ly + sp.height / sp.dpr), () => moonAt(o));
      }
      if (!n) break;
      const v = n.v, px = n.px, py = n.py, pn = n.pn;
      let r = Math.max(rmin, (1.4 + Math.min(3.2, Math.sqrt(n.sz) * 0.5)) * (n.ps / this.k) * 1.1 * 1.12 * zg * zs);
      if (r > this.pMaxRun) this.pMaxRun = r;
      { const b0 = 1.4 + Math.min(3.2, Math.sqrt(n.sz) * 0.5); if (b0 > this.pBaseRun) this.pBaseRun = b0; }
      n.star = feat.get(n.path) || 0;
      if (n.star) r *= 1.35;
      if (this.intro) { const c = 7 * Math.max(1, sz); if (r > c) r = c + (r - c) * (this.intro.w || 0); }
      const hv = n === hover, sh = n === shown, isHovNbr = !!(hovAdj && hovAdj.has(n)), edge = r * 14 + 40;
      if (!sh && (px < -edge || py < -edge || px > W + edge || py > H + edge)) continue;
      let a = n.star ? 0.8 + 0.2 * pn : 0.44 + 0.56 * pn;
      if (q && !n.m) a *= 0.18;
      if (!inFocus(n)) a *= 0.15;
      if (hfK > 0.002) {
        if (hv) a = 1;
        else if (isHovNbr) a = Math.max(a, 0.92 * hfK);
        else if (!sh) a *= (1 - 0.8 * hfK);
      }
      if (v < 1) {
        a *= v; r *= 0.5 + 0.5 * v;
        glow('#fffaf0', px, py, r * (3 + 10 * (1 - v)) * 1.3, cl(1 - v)); ctx.globalAlpha = 1;
      }
      let col = n.star === 2 ? '#ffffff' : pS >= 0 && n.colW && n.ciW >= 0 ? this.pcMix(n.ciW, n.ci, ink) : ink ? inkOf(n.color) : n.color;
      if (hlMode === 'heatmap') {
        const ageD = n.file && n.file.stat ? Math.max(0, (now - n.file.stat.mtime) / 86400000) : 999;
        if (ageD <= 1) { col = '#fff1b8'; r *= 1.25; a = 1; }
        else if (ageD <= 7) { col = '#ff9852'; r *= 1.12; a = Math.max(a, 0.92); }
        else if (ageD <= 30) { col = '#d87cff'; a = Math.max(a, 0.65); }
        else { col = '#4d78b5'; if (!hv && !sh) a *= 0.32; }
      } else if (hlMode === 'orphans') {
        if (n.gdeg === 0) {
          col = '#ff6b7a'; r *= 1.3; a = 1;
          const op = 0.5 + 0.5 * Math.sin(t / 550 + hash(n.path + '~op') * TAU);
          ringAt('#ff6b7a', px, py, r * (2.2 + 0.8 * op), 1.1, cl(0.75 * (1 - 0.35 * op)));
        } else if (!hv && !sh) a *= 0.16;
      } else if (hlMode === 'spectral') {
        const g = n.gdeg || 0;
        if (g >= 20) { col = '#9bb0ff'; r *= 1.28; a = Math.max(a, 0.96); }
        else if (g >= 12) { col = '#aabfff'; r *= 1.18; a = Math.max(a, 0.92); }
        else if (g >= 7) { col = '#cad7ff'; r *= 1.1; a = Math.max(a, 0.85); }
        else if (g >= 4) { col = '#f8f7ff'; }
        else if (g >= 2) { col = '#fff4d6'; }
        else if (g === 1) { col = '#ffd2a1'; }
        else { col = '#ff8b54'; a *= 0.82; }
      } else if (hlMode === 'doppler') {
        const vr = n.vr || 0, mag = Math.min(1, Math.abs(vr) * 1.25);
        if (vr < -0.06) {
          col = mag > 0.55 ? '#54b4ff' : '#a6dbff';
          a = Math.max(a, 0.72 + 0.28 * mag);
        } else if (vr > 0.06) {
          col = mag > 0.55 ? '#ff5c5c' : '#ffa68a';
          a = Math.max(a, 0.62 + 0.25 * mag);
        } else {
          col = '#f4f1ea';
        }
      }
      if (trSet) {
        if (trSet.has(n)) { a = 1; r *= 1.2; }
        else if (!hv && !sh) a *= 0.22;
      }
      if (filterOn) {
        if (this.matchesFilter(n, now)) { a = Math.max(a, 0.94); r *= 1.12; }
        else if (!hv && !sh) a *= 0.14;
      }
      if (pinSet && pinSet.has(n.path)) {
        a = Math.max(a, 0.95);
        ringAt('#ffe08a', px, py, r + 4.2, 1.3, 0.86);
      }
      const fresh = n.file && now - n.file.stat.mtime < 600000;
      if (fresh) { const h = 0.5 + 0.5 * Math.sin(t / 380 + hash(n.path) * 6); disc(ink ? inkOf(C.mint) : C.mint, px, py, r * 3.4, cl(0.17 * h * a)); }
      if (n.loop && !sh && lpk > 0.002) {
        const lf = n.loopFront, ph = n.lph || (n.lph = 1 + hash(`${n.path}\u0003`) * 6), h = 0.5 + 0.5 * Math.sin(t / (lf ? 650 : 1150) + ph), lr = Math.max(lf ? 18 : 11, r * (lf ? 9 : 6));
        const lc = ink ? inkOf(C.sand) : C.sand, la = Math.min(1, a * 1.5) * (ink ? 0.8 : gk) * lpk;
        glow(lc, px, py, lr, cl((lf ? 0.75 + 0.25 * h : 0.4 + 0.35 * h) * la));
        if (lf) {
          glow(lc, px, py, lr * 0.55, cl((0.6 + 0.4 * h) * la));
          const e = ((t + ph * 530) % 3200) / 3200; glow(lc, px, py, lr * (0.7 + 1.5 * e), cl(0.7 * (1 - e) * (1 - e) * la));
        }
        ctx.globalAlpha = 1;
      }
      const hubP = settingOf(this.plugin.settings, 'hubPulse') && !sh && (n.deg >= 5 || top.has(n.path));
      if (hubP) {
        const hp = 0.5 + 0.5 * Math.sin(t / 950 + hash(n.path + '~hp') * 6.28);
        ringAt(col, px, py, r * (2.1 + 0.9 * hp), Math.max(0.8, r * 0.16), cl((0.28 + 0.22 * (1 - hp)) * a));
      }
      const isSaturn = satOn && !sh && r >= 2.0 && (n.gdeg >= satMin || n.deg >= satMin || top.has(n.path));
      const defocus = dofS > 0 && !hv && !sh && !isHovNbr ? Math.max(0, (Math.abs(pn - 0.52) * 2 - 0.28) / 0.72) * dofS : 0;
      glow(col, px, py, r * (n.star ? 5.6 : hv ? 6.4 : (4.4 + 3.8 * defocus)), cl((n.star || hv ? 1 : 0.62 * (1 - 0.18 * defocus)) * a * gk));
      if (defocus > 0.08) {
        disc(col, px, py, r * (1.35 + 1.55 * defocus), cl(0.24 * defocus * a * dk));
      }
      disc(hv || sh ? '#ffffff' : col, px, py, hv ? r + 2.0 : r * (1 + 0.25 * defocus), sh || hv ? 1 : cl(a * dk * (1 - 0.48 * defocus)));
      if ((hv || sh) && hfOn) {
        const retP = 0.5 + 0.5 * Math.sin(t / 280);
        ringAt('#ffffff', px, py, r + 5.2 + 1.4 * retP, 1.35, 0.92);
        ringAt(col, px, py, r + 9.5 + 2.2 * retP, 0.95, 0.58);
        const brR = r + 11.5 + 1.8 * retP, brA = t * (sh && !hv ? 0.0005 : 0.0012);
        over(px - brR - 6, py - brR - 6, px + brR + 6, py + brR + 6, () => {
          ctx.save();
          ctx.translate(px, py);
          ctx.rotate(brA);
          ctx.strokeStyle = rgba(ink ? C.text : (sh && !hv ? '#ffe08a' : '#fffaf0'), 0.85);
          ctx.lineWidth = 1.25;
          for (let q = 0; q < 4; q++) {
            const a0 = q * (Math.PI * 0.5) + 0.22, a1 = a0 + 0.48;
            ctx.beginPath(); ctx.arc(0, 0, brR, a0, a1); ctx.stroke();
          }
          ctx.restore();
        });
      } else if (isHovNbr && hfK > 0.05) {
        ringAt(col, px, py, r + 3.4, 0.95, 0.55 * hfK);
      }
      if (isSaturn) {
        const rx = Math.min(34, r * 2.55), ry = rx * 0.33, tilt = -0.34 + (hash(n.path + '~sat') - 0.5) * 0.55;
        const satCol = col, satA = cl((hv ? 0.9 : 0.58) * a);
        over(px - rx * 1.35 - 2, py - rx * 1.35 - 2, px + rx * 1.35 + 2, py + rx * 1.35 + 2, () => {
          ctx.save();
          ctx.translate(px, py);
          ctx.rotate(tilt);
          ctx.globalCompositeOperation = ink ? 'source-over' : 'lighter';
          ctx.strokeStyle = rgba(satCol, satA);
          ctx.lineWidth = Math.max(1.0, r * 0.28);
          ctx.beginPath(); ctx.ellipse(0, 0, rx, ry, 0, 0, TAU); ctx.stroke();
          ctx.strokeStyle = rgba(ink ? satCol : '#fffaf0', satA * 0.52);
          ctx.lineWidth = Math.max(0.65, r * 0.14);
          ctx.beginPath(); ctx.ellipse(0, 0, rx * 1.24, ry * 1.24, 0, 0, TAU); ctx.stroke();
          ctx.restore();
        });
      }
      if (ink && r > 2.6 && !hv && !sh && PAPER.shine) glow(TH.bg, px - 0.3 * r, py - 0.32 * r, r * 0.95, cl(PAPER.shine * a));
      if (r > 1.8 && !hv && !sh && !ink) disc('#fffaf0', px, py, r * (n.star ? 0.55 : 0.45), cl((n.star ? 0.85 : 0.48) * a));
      ctx.globalAlpha = 1;
      if (n.loopFront && lpk > 0.002 && !this.look && n !== shown && !(q && n.m) && !(foc !== null && n.ring === foc)) {
        const sp = this.labelSprite(n.name, C.sand), la = cl(0.62 * a * (0.6 + 0.4 * pn)) * lpk, lx = px + r + 6, ly = py + 3 - sp.base, lw = sp.width / sp.dpr, lh = sp.height / sp.dpr;
        over(lx, ly, lx + lw, ly + lh, () => { ctx.globalAlpha = la; ctx.drawImage(sp, lx, ly, lw, lh); ctx.globalAlpha = 1; });
      } else if (!this.look && (top.has(n.path) || (near && near.has(n))) && n !== shown && !(q && n.m) && !(foc !== null && n.ring === foc)) {
        const k = prox(px, py, 220, 30);
        if (k > 0.01) {
          const sp = this.labelSprite(n.name, C.text2), la = 0.9 * k * (0.5 + 0.5 * pn) * (inFocus(n) ? 1 : 0.3) * (top.has(n.path) ? 1 : nnk), lx = px + r + 5, ly = py + 3 - sp.base, lw = sp.width / sp.dpr, lh = sp.height / sp.dpr;
          over(lx, ly, lx + lw, ly + lh, () => { ctx.globalAlpha = la; ctx.drawImage(sp, lx, ly, lw, lh); ctx.globalAlpha = 1; });
        }
      }
      const hl = halos.get(n.path);
      if (hl && (hl.ping || hl.glow || hl.fill)) {
        const hR = Math.max(r * 5, r + 30, hl.fill ? Math.max(Math.max(r + 1, MAIL_MIN) * 5, 3 * MAIL_MIN) : 0) + 2, nc = n.color;
        over(px - hR, py - hR, px + hR, py + hR, () => {
          if (hl.ping) {
            const pc = typeof hl.ping === 'string' ? hl.ping : nc, halo = ctx.createRadialGradient(px, py, 0, px, py, r * 4);
            halo.addColorStop(0, rgba(pc, 0.3 * a)); halo.addColorStop(1, rgba(pc, 0));
            ctx.fillStyle = halo; ctx.beginPath(); ctx.arc(px, py, r * 4, 0, TAU); ctx.fill();
            for (const [lag, k] of [[0, 1], [500, 0.45]]) {
              const e = ((t - lag) % 2400) / 2400;
              if (e < 0) continue;
              ctx.strokeStyle = rgba(pc, 0.7 * k * a * (1 - e) ** 1.5); ctx.lineWidth = 1.2;
              ctx.beginPath(); ctx.arc(px, py, r + 2 + 26 * e, 0, TAU); ctx.stroke();
            }
          }
          if (hl.glow) {
            const h = 0.6 + 0.4 * Math.sin(t / 900), halo = ctx.createRadialGradient(px, py, 0, px, py, r * 5);
            halo.addColorStop(0, rgba(hl.glow, 0.4 * h * a)); halo.addColorStop(1, rgba(hl.glow, 0));
            ctx.fillStyle = halo; ctx.beginPath(); ctx.arc(px, py, r * 5, 0, TAU); ctx.fill();
          }
          if (hl.fill) {
            const fr = Math.max(r + 1, MAIL_MIN), gR = Math.max(fr * 5, 3 * MAIL_MIN), halo = ctx.createRadialGradient(px, py, 0, px, py, gR);
            halo.addColorStop(0, rgba(hl.fill, MAIL_GLOW * a)); halo.addColorStop(1, rgba(hl.fill, 0));
            ctx.fillStyle = halo; ctx.beginPath(); ctx.arc(px, py, gR, 0, TAU); ctx.fill();
            ctx.fillStyle = hl.fill; ctx.beginPath(); ctx.arc(px, py, fr, 0, TAU); ctx.fill();
          }
        });
      }
      if (n.sz >= 14 && zo > 0.02) { ringAt(col, px, py, r + 3.5 * zo, 0.8, cl(a * 0.55 * zo * (ink ? PAPER.ring : 1))); ctx.globalAlpha = 1; }
      if (sh) {
        const pulse = 0.5 + 0.5 * Math.sin(t / 420), nm = n.name, sr = r + 6 + 2 * pulse;
        setFont(`10.5px ${this.mono()}`);
        const lw = ctx.measureText(nm).width, lx = px + r + 12 + lw > W - 8 ? px - r - 12 - lw : px + r + 12;
        shownBox = [lx - 2, py - 6.5, lx + lw + 2, py + 6.5];
        over(Math.min(px - sr - 2, lx - 2), py - Math.max(sr + 2, 12), Math.max(px + sr + 2, lx + lw + 2), py + Math.max(sr + 2, 9), () => {
          ctx.strokeStyle = rgba(C.sand, 0.55 + 0.3 * pulse); ctx.lineWidth = 1; ctx.beginPath(); ctx.arc(px, py, sr, 0, TAU); ctx.stroke();
          ctx.fillStyle = C.sand; ctx.globalAlpha = 0.95; font = ''; setFont(`10.5px ${this.mono()}`);
          ctx.fillText(nm, lx, py + 3.5); ctx.globalAlpha = 1;
        });
      } else if ((q && n.m && n.qr < big60) || (foc !== null && n.ring === foc && n.rank < big60)) LQ.push(n, px + r + 5, py + 3, pn);
      ctx.globalAlpha = 1;
    }
    if (D) this.dotsFlush(D);
    if (LQ.length) {
      const ord = this.lqOrd || (this.lqOrd = []); ord.length = 0;
      for (let j = 0; j < LQ.length; j += 4) ord.push(j);
      const rk = (j) => (q && LQ[j].m ? LQ[j].qr : LQ[j].rank);
      ord.sort((a, b) => rk(a) - rk(b));
      const B = this.lqBox || (this.lqBox = []); B.length = 0;
      if (shownBox) B.push(...shownBox);
      for (const j of ord) {
        const n = LQ[j], x = LQ[j + 1], y = LQ[j + 2], qm = q && n.m;
        setFont(qm ? `10.5px ${this.mono()}` : `10px ${this.mono()}`);
        if (n.lwf !== font) { n.lw = ctx.measureText(n.name).width; n.lwf = font; }
        const x0 = x - 2, y0 = y - 10, x1 = x + n.lw + 2, y1 = y + 3;
        let hit = false;
        for (let b = 0; b < B.length && !hit; b += 4) hit = x0 < B[b + 2] && x1 > B[b] && y0 < B[b + 3] && y1 > B[b + 1];
        if (hit) continue;
        B.push(x0, y0, x1, y1);
        if (qm) { ctx.fillStyle = C.sand; ctx.globalAlpha = 0.95; } else { ctx.fillStyle = C.text2; ctx.globalAlpha = cl(0.55 + 0.4 * LQ[j + 3]); }
        ctx.fillText(n.name, x, y);
      }
      ctx.globalAlpha = 1;
    }
  }
  beltGL() {
    if (this.glOff) return null;
    if (this.bgl) return this.bgl;
    try {
      let J = this.bglJob;
      if (!J) {
        const c = document.createElement('canvas');
        const gl = c.getContext('webgl2', { alpha: true, premultipliedAlpha: true, antialias: false, depth: false, stencil: false, preserveDrawingBuffer: false, failIfMajorPerformanceCaveat: true });
        if (!gl) throw 0;
        const sh = (type, src) => { const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); return s; };
        const pg = gl.createProgram(), vs = sh(gl.VERTEX_SHADER, BELT_VS), fs = sh(gl.FRAGMENT_SHADER, BELT_FS);
        gl.attachShader(pg, vs); gl.attachShader(pg, fs); gl.linkProgram(pg);
        const pgB = gl.createProgram(), vsB = sh(gl.VERTEX_SHADER, BELT_VS2);
        gl.attachShader(pgB, vsB); gl.attachShader(pgB, fs); gl.linkProgram(pgB);
        const pgD = gl.createProgram(), vsD = sh(gl.VERTEX_SHADER, DOT_VS), fsD = sh(gl.FRAGMENT_SHADER, DOT_FS);
        gl.attachShader(pgD, vsD); gl.attachShader(pgD, fsD); gl.linkProgram(pgD);
        const pgH = gl.createProgram(), vsH = sh(gl.VERTEX_SHADER, HAZE_VS), fsH = sh(gl.FRAGMENT_SHADER, HAZE_FS);
        gl.attachShader(pgH, vsH); gl.attachShader(pgH, fsH); gl.linkProgram(pgH);
        this.bglJob = { c, gl, pg, vs, fs, pgB, vsB, pgD, vsD, fsD, pgH, vsH, fsH, ext: gl.getExtension('KHR_parallel_shader_compile'), n: 0 };
        return null;
      }
      const { c, gl, pg, vs, fs, pgB, vsB, pgD, vsD, fsD, pgH, vsH, fsH, ext } = J;
      if (ext && ++J.n < 240 && !(gl.getProgramParameter(pg, ext.COMPLETION_STATUS_KHR) && gl.getProgramParameter(pgB, ext.COMPLETION_STATUS_KHR) && gl.getProgramParameter(pgD, ext.COMPLETION_STATUS_KHR) && gl.getProgramParameter(pgH, ext.COMPLETION_STATUS_KHR))) return null;
      this.bglJob = null;
      if (gl.getProgramParameter(pg, gl.LINK_STATUS) !== true || gl.getShaderParameter(vs, gl.COMPILE_STATUS) !== true || gl.getShaderParameter(fs, gl.COMPILE_STATUS) !== true) throw 0;
      const okB = gl.getProgramParameter(pgB, gl.LINK_STATUS) === true && gl.getShaderParameter(vsB, gl.COMPILE_STATUS) === true;
      gl.useProgram(pg); const vaoA = gl.createVertexArray(); gl.bindVertexArray(vaoA);
      const qb = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, qb); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([0, 0, 1, 0, 0, 1, 1, 1]), gl.STATIC_DRAW);
      const lq = gl.getAttribLocation(pg, 'q'), la = gl.getAttribLocation(pg, 'a'), lk = gl.getAttribLocation(pg, 'k'), ib = gl.createBuffer();
      gl.enableVertexAttribArray(lq); gl.vertexAttribPointer(lq, 2, gl.FLOAT, false, 0, 0);
      gl.bindBuffer(gl.ARRAY_BUFFER, ib);
      gl.enableVertexAttribArray(la); gl.vertexAttribPointer(la, 4, gl.FLOAT, false, 20, 0); gl.vertexAttribDivisor(la, 1);
      gl.enableVertexAttribArray(lk); gl.vertexAttribPointer(lk, 1, gl.FLOAT, false, 20, 16); gl.vertexAttribDivisor(lk, 1);
      gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); gl.disable(gl.DITHER); gl.enable(gl.SCISSOR_TEST);
      c.addEventListener('webglcontextlost', (e) => { e.preventDefault(); if (c.given) return; this.glOff = true; this.bgl = null; });
      this.bgl = { c, gl, pg, vaoA, qb, ib, uS: gl.getUniformLocation(pg, 'S'), uP: gl.getUniformLocation(pg, 'P'), F: new Float32Array(5 * 16384), pal: '',
        pgB: okB ? pgB : null, uSB: okB ? gl.getUniformLocation(pgB, 'S') : null, uPB: okB ? gl.getUniformLocation(pgB, 'P') : null, uU: okB ? gl.getUniformLocation(pgB, 'U') : null,
        L: okB ? ['q', 'ph', 'o1', 'o2', 'o3', 'cl'].map((n) => gl.getAttribLocation(pgB, n)) : null, palB: '', gb: new Map(), built: false, dot: null };
      try {
        if (gl.getProgramParameter(pgD, gl.LINK_STATUS) === true && gl.getShaderParameter(vsD, gl.COMPILE_STATUS) === true && gl.getShaderParameter(fsD, gl.COMPILE_STATUS) === true) {
          const vao = gl.createVertexArray(), ib = gl.createBuffer(), L = ['q', 'a', 'c', 'w'].map((n) => gl.getAttribLocation(pgD, n));
          if (L.every((l) => l >= 0)) {
            gl.bindVertexArray(vao);
            gl.bindBuffer(gl.ARRAY_BUFFER, qb); gl.enableVertexAttribArray(L[0]); gl.vertexAttribPointer(L[0], 2, gl.FLOAT, false, 0, 0);
            gl.bindBuffer(gl.ARRAY_BUFFER, ib);
            for (const l of L.slice(1)) { gl.enableVertexAttribArray(l); gl.vertexAttribDivisor(l, 1); }
            const tex = gl.createTexture();
            gl.bindTexture(gl.TEXTURE_2D, tex);
            gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
            gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
            this.bgl.dot = { pg: pgD, vao, ib, L, tex, src: null, uS: gl.getUniformLocation(pgD, 'S'), uT: gl.getUniformLocation(pgD, 'T'), uU: gl.getUniformLocation(pgD, 'U'), cov: null };
          }
          gl.bindVertexArray(null);
        }
      } catch { if (this.bgl) this.bgl.dot = null; }
      this.bgl.hz = null;
      try {
        if (gl.getProgramParameter(pgH, gl.LINK_STATUS) === true && gl.getShaderParameter(vsH, gl.COMPILE_STATUS) === true && gl.getShaderParameter(fsH, gl.COMPILE_STATUS) === true) {
          const vao = gl.createVertexArray(), ib = gl.createBuffer(), L = ['q', 'a', 'b'].map((n) => gl.getAttribLocation(pgH, n));
          if (L.every((l) => l >= 0)) {
            gl.bindVertexArray(vao);
            gl.bindBuffer(gl.ARRAY_BUFFER, qb); gl.enableVertexAttribArray(L[0]); gl.vertexAttribPointer(L[0], 2, gl.FLOAT, false, 0, 0);
            gl.bindBuffer(gl.ARRAY_BUFFER, ib);
            gl.enableVertexAttribArray(L[1]); gl.vertexAttribPointer(L[1], 4, gl.FLOAT, false, 32, 0); gl.vertexAttribDivisor(L[1], 1);
            gl.enableVertexAttribArray(L[2]); gl.vertexAttribPointer(L[2], 4, gl.FLOAT, false, 32, 16); gl.vertexAttribDivisor(L[2], 1);
            this.bgl.hz = { pg: pgH, vao, ib, F: new Float32Array(8 * (BELT_HAZE.n1 + BELT_HAZE.n2)), uS: gl.getUniformLocation(pgH, 'S'), uP: gl.getUniformLocation(pgH, 'P'), col: hex3(BELT_HAZE.col) };
          }
          gl.bindVertexArray(null);
        }
      } catch { if (this.bgl) this.bgl.hz = null; }
    } catch { this.glOff = true; this.dropJobGL(); return null; }
    return this.bgl;
  }
  beltRec(G, belt, t) {
    const gl = G.gl, rk = belt.rocks, n = rk.length;
    let rec = G.gb.get(belt);
    if (rec && (rec.c !== belt.c || rec.n !== n)) { this.beltFree(G, rec); G.gb.delete(belt); rec = null; }
    if (!rec) {
      if (G.built) return null;
      G.built = true;
      try {
        const S = new Float32Array(n * 12), L = G.L;
        for (let i = 0, j = 0; i < n; i++, j += 12) {
          const b = rk[i];
          S[j] = b.w; S[j + 1] = b.r; S[j + 2] = b.e; S[j + 3] = b.pc; S[j + 4] = b.ps; S[j + 5] = b.y; S[j + 6] = b.yi; S[j + 7] = b.al; S[j + 8] = b.d; S[j + 9] = b.u; S[j + 10] = b.s; S[j + 11] = b.tone * 3 + b.big;
        }
        const vao = gl.createVertexArray(), bs = gl.createBuffer(), bp = gl.createBuffer(), ph = new Float32Array(n);
        gl.bindVertexArray(vao);
        gl.bindBuffer(gl.ARRAY_BUFFER, G.qb); gl.enableVertexAttribArray(L[0]); gl.vertexAttribPointer(L[0], 2, gl.FLOAT, false, 0, 0);
        gl.bindBuffer(gl.ARRAY_BUFFER, bs); gl.bufferData(gl.ARRAY_BUFFER, S, gl.STATIC_DRAW);
        [[2, 3, 0], [3, 4, 12], [4, 4, 28], [5, 1, 44]].forEach(([k, m, off]) => { gl.enableVertexAttribArray(L[k]); gl.vertexAttribPointer(L[k], m, gl.FLOAT, false, 48, off); gl.vertexAttribDivisor(L[k], 1); });
        gl.bindBuffer(gl.ARRAY_BUFFER, bp); gl.bufferData(gl.ARRAY_BUFFER, ph, gl.DYNAMIC_DRAW);
        gl.enableVertexAttribArray(L[1]); gl.vertexAttribPointer(L[1], 1, gl.FLOAT, false, 0, 0); gl.vertexAttribDivisor(L[1], 1);
        rec = { belt, c: belt.c, n, vao, bs, bp, ph, tb: NaN, U: new Float32Array(40) };
        G.gb.set(belt, rec);
      } catch { G.pgB = null; return null; }
    }
    if (!(Math.abs(t - rec.tb) <= 40000)) {
      const ph = rec.ph;
      for (let i = 0; i < n; i++) { const b = rk[i]; ph[i] = (b.a0 + b.w * t) % TAU; }
      rec.tb = t; gl.bindBuffer(gl.ARRAY_BUFFER, rec.bp); gl.bufferSubData(gl.ARRAY_BUFFER, 0, ph);
    }
    return rec;
  }
  beltFree(G, rec) {
    try { G.gl.deleteBuffer(rec.bs); G.gl.deleteBuffer(rec.bp); G.gl.deleteVertexArray(rec.vao); } catch {   }
  }
  dropJobGL() {
    const J = this.bglJob; this.bglJob = null;
    if (J) try { const x = J.gl.getExtension('WEBGL_lose_context'); if (x) x.loseContext(); } catch {   }
  }
  drawBelts(t, W, H) {
    const ctx = this.ctx;
    const tr = this.beltTry || (this.beltTry = { f: 0, gl: [], cv: [] }), a0 = performance.now();
    let G = tr.pick === 'cv' || (!tr.pick && tr.f >= 70 && tr.f < 110) ? null : this.beltGL();
    const T = G && ctx.getTransform ? ctx.getTransform() : null, dp = T ? T.a : 1;
    if (G && (!T || T.b || T.c || T.e || T.f || Math.abs(T.a - T.d) > 1e-9)) G = null;
    const TH = this.theme(), ink = !!TH.ink, grey = ink ? '#c4bdb0' : BELT_GREY, nb = beltNear(this.zoom, this.zoomLand, this.pitch, ink);
    const dpKey = settingOf(this.plugin.settings, 'diskPreset');
    const bc = settingOf(this.plugin.settings, 'beltColor');
    const bcMap = {
      ice: ['#cfeaff', '#7bbef5', '#a8d8ff', '#5d98d6', '#335c8a'],
      gold: ['#fff6dc', '#e2b561', '#ffe3a3', '#c78c38', '#7a521d'],
      rose: ['#ffe4ec', '#db7a96', '#f5a3b8', '#b84b6b', '#6e2840'],
      white: ['#ffffff', '#d4d8e0', '#f4f6fa', '#a6adb8', '#68707d'],
      violet: ['#efe0ff', '#a87de8', '#cba6ff', '#7d52c4', '#462a78'],
      emerald: ['#d8fff0', '#6ad4a8', '#8ff2c6', '#3ea67d', '#1f5e47'],
      crimson: ['#ffdce4', '#e85d75', '#ff7a98', '#b82846', '#661426'],
      amber: ['#ffefd1', '#f0a642', '#ffd180', '#c4741d', '#6e3d0d'],
      magenta: ['#ffe0f5', '#eb52b8', '#ff7ad6', '#b82588', '#631249'],
      teal: ['#d6fff8', '#42c9b8', '#78f0e0', '#248f82', '#124d46'],
      lavender: ['#f2ebff', '#b99ef5', '#d9c7ff', '#876cc9', '#4b3a78'],
      sakura: ['#fff0f5', '#eb9db8', '#ffc2d9', '#cc6e91', '#7a3c55'],
      silver: ['#ffffff', '#cfd6e0', '#e6ecf5', '#8c96a6', '#4c5461'],
      copper: ['#ffeadb', '#d98a5f', '#f2b28d', '#a65c37', '#5c2f1a'],
      neoncyan: ['#d6fcff', '#2ce4f5', '#7af2ff', '#169eb0', '#0b525c'],
    };
    let bcp = DISK_PRESETS[dpKey] || bcMap[bc] || null;
    if (!DISK_PRESETS[dpKey] && bc === 'custom') {
      const ch = settingOf(this.plugin.settings, 'beltColorCustom');
      bcp = [mixHex(ch, '#ffffff', 0.45), mixHex(ch, '#000000', 0.15), ch, mixHex(ch, '#000000', 0.38), mixHex(ch, '#000000', 0.62)];
    }
    const bc0 = bcp ? bcp[0] : C.text2, bc1 = bcp ? bcp[1] : C.muted, bc2 = bcp ? bcp[2] : (TH.acc || C.sand), bc3 = bcp ? bcp[3] : grey, bc4 = bcp ? bcp[4] : BELT_DARK;
    const pal = G ? [bc0, bc1, bc2, bc3, ink ? TH.bg : '#000000', bc4] : null;
    const pk = pal && pal.join();
    if (G && pk !== G.pal) {
      const v = pal.map(hex3);
      if (v.every(Boolean)) { G.gl.useProgram(G.pg); G.gl.uniform3fv(G.uP, v.flat()); G.pal = pk; G.pv = v.flat(); } else G = null;
    }
    const allBelts = [this.belt, this.belt2, ...(this.extraBelts || [])].filter(Boolean);
    if (G) { let brn = 0; for (const b of allBelts) brn += b.rocks.length; const need = 5 * (this.dust.length + (ink ? 2 : 1) * ((this.rogue ? this.rogue.length : 0) + brn)); if (G.F.length < need) G.F = new Float32Array(need); }
    const F = G ? G.F : null;
    let o = 0, x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
    let ho = 0;
    const dTilt = settingOf(this.plugin.settings, 'diskTilt') / 100;
    const dOp = settingOf(this.plugin.settings, 'diskOpacity') / 100;
    const dThk = settingOf(this.plugin.settings, 'diskThickness') / 100;
    const beltA = Math.max(0.05, Math.min(1.6, BELT_A * dOp));
    const dRand = !!settingOf(this.plugin.settings, 'diskRandomTilt');
    const dSeed = this.plugin.settings.diskTiltSeed || 1;
    const dRandCol = !!settingOf(this.plugin.settings, 'diskRandomColor');
    const dColSeed = this.plugin.settings.diskColorSeed || 1;
    const R = this.rmax || 400, cy = Math.cos(this.yaw), sy = Math.sin(this.yaw);
    let ct = Math.cos(0.07 * dTilt), st = Math.sin(0.07 * dTilt), bca = 1, bsa = 0;
    const cpi = Math.cos(this.pitch), spi = Math.sin(this.pitch), kz = this.k * this.zoom, FP = this.fp || (this.fp = { x: 0, y: 0, near: 0 });
    const PD = this.D || 3400, wv = this.waves && this.waves.length;
    const BJ = [], GB = !!(G && G.pgB && !wv);
    if (G) { G.built = false; for (const [b, r] of G.gb) if (!allBelts.includes(b)) { this.beltFree(G, r); G.gb.delete(b); } }
    let nr = R;
    const fastN = (x, y0, z0) => {
      const y = y0 * ct - z0 * st, zt = y0 * st + z0 * ct, xr = x * bca + zt * bsa, z = -x * bsa + zt * bca;
      const x1 = xr * cy + z * sy, z1 = -xr * sy + z * cy;
      const y2 = y * cpi - z1 * spi, z2 = y * spi + z1 * cpi, s = (PD / (PD + z2)) * kz;
      FP.x = this.cx + x1 * s; FP.y = this.cy + y2 * s; FP.z = z2; FP.near = Math.max(0, Math.min(1, 1 - (z2 + nr) / (2 * nr)));
      if (wv) { const o = this.waveAt(FP.x, FP.y); FP.x += o.x; FP.y += o.y; }
      return FP;
    };
    const fr = this.fr, frw = fr ? fr.w : 0, scw = (sc) => 1 + (sc - 1) * frw;
    const fastF = (x, y0, z0) => {
      const ya = y0 * ct - z0 * st, zt = y0 * st + z0 * ct, xr = x * bca + zt * bsa, za = -x * bsa + zt * bca;
      const xe = xr - fr.ex, ye = ya - fr.ey, ze = za - fr.ez, xa = xe * cy + ze * sy, zb = -xe * sy + ze * cy, y2 = ye * cpi - zb * spi, dz = ye * spi + zb * cpi;
      FP.z = dz - PD;
      if (dz < fr.nz) { FP.x = -1e5; FP.y = -1e5; FP.near = 0; FP.sc = 0; return FP; }
      const s = fr.f / dz;
      FP.x = this.cx + (xa * fr.cr - y2 * fr.sr) * s; FP.y = this.cy + (xa * fr.sr + y2 * fr.cr) * s; FP.sc = Math.max(0.6, Math.min(4, s / kz));
      FP.near = Math.max(0, Math.min(1, 1 - (dz - fr.dref + nr) / (2 * nr)));
      if (wv) { const o = this.waveAt(FP.x, FP.y); FP.x += o.x; FP.y += o.y; }
      return FP;
    };
    const fast = fr ? fastF : fastN;
    for (const d of this.dust) {
      const th = d.a0 + d.w * t, p = fast(Math.cos(th) * d.r * R, d.y * R, Math.sin(th) * d.r * R);
      if (p.x < -4 || p.y < -4 || p.x > W + 4 || p.y > H + 4) continue;
      const al = Math.min(1, d.al * (0.5 + 0.5 * p.near)) * beltA;
      if (F) {
        const ps = fr ? scw(p.sc) : 1;
        if (d.big) { F[o] = p.x * dp; F[o + 1] = p.y * dp; F[o + 2] = 1.25 * ps * dp; F[o + 4] = 3; }
        else { F[o] = (p.x + 0.65 * ps) * dp; F[o + 1] = (p.y + 0.65 * ps) * dp; F[o + 2] = 0.73 * ps * dp; F[o + 4] = 1; }
        F[o + 3] = al; o += 5;
        if (p.x < x0) x0 = p.x; if (p.x > x1) x1 = p.x; if (p.y < y0) y0 = p.y; if (p.y > y1) y1 = p.y;
        continue;
      }
      ctx.globalAlpha = al;
      if (d.big) { ctx.fillStyle = bc1; ctx.beginPath(); ctx.arc(p.x, p.y, 1.25 * (fr ? scw(p.sc) : 1), 0, TAU); ctx.fill(); }
      else { ctx.fillStyle = bc0; ctx.fillRect(p.x, p.y, 1.3 * (fr ? scw(p.sc) : 1), 1.3 * (fr ? scw(p.sc) : 1)); }
    }
    const rgs = this.rogue;
    if (rgs) {
      const rzr = Math.max(0.6, Math.min(1.1, (R * kz) / 330)), RK = [5, 7, 3];
      for (let i = 0; i < rgs.length; i++) {
        const b = rgs[i], th = b.a0 + b.w * t, ca = Math.cos(th), sa = Math.sin(th), rr = b.r * (1 + b.e * (ca * b.pc - sa * b.ps)) * R, u = ca * rr, v = sa * rr, zq = v * b.ci;
        const p = fast(u * b.cn + zq * b.sn, v * b.si, -u * b.sn + zq * b.cn), dz = (PD + p.z) / PD;
        if (dz < 0.3 || p.x < -9 || p.y < -9 || p.x > W + 9 || p.y > H + 9) continue;
        const al = Math.min(1, b.al * (0.55 + 0.45 * p.near)) * Math.min(1, (dz - 0.3) / 0.2), rad = (b.big ? 2.05 : 1.5) * rzr * (ink ? PAPER.rock : 1) * Math.max(0.6, Math.min(1.5, 1 / Math.sqrt(dz))) * (fr ? Math.min(scw(p.sc), 2.5) : 1);
        if (F) {
          if (ink && PAPER.halo > 0) { F[o] = p.x * dp; F[o + 1] = p.y * dp; F[o + 2] = (rad + PAPER.halo * rzr) * dp; F[o + 3] = 0.85 * al; F[o + 4] = 9; o += 5; }
          F[o] = p.x * dp; F[o + 1] = p.y * dp; F[o + 2] = rad * dp; F[o + 3] = ink ? PAPER.rockA + (1 - PAPER.rockA) * al : al; F[o + 4] = RK[b.tone]; o += 5;
          if (p.x - rad < x0) x0 = p.x - rad; if (p.x + rad > x1) x1 = p.x + rad; if (p.y - rad < y0) y0 = p.y - rad; if (p.y + rad > y1) y1 = p.y + rad;
          continue;
        }
        if (ink && PAPER.halo > 0) { ctx.fillStyle = this.theme().bg; ctx.globalAlpha = 0.85 * al; ctx.beginPath(); ctx.arc(p.x, p.y, rad + PAPER.halo * rzr, 0, TAU); ctx.fill(); }
        ctx.fillStyle = b.tone === 0 ? bc2 : b.tone === 1 ? bc3 : bc1; ctx.globalAlpha = ink ? PAPER.rockA + (1 - PAPER.rockA) * al : al;
        ctx.beginPath(); ctx.arc(p.x, p.y, rad, 0, TAU); ctx.fill();
      }
    }
    for (let bi = 0; bi < allBelts.length; bi++) {
      const belt = allBelts[bi];
      if (!belt) continue;
      let bIncl, bAsc;
      if (dRand) {
        bIncl = (hash(`dt:${dSeed}:${bi}:i`) * 2 - 1) * 0.52 * dTilt;
        bAsc = hash(`dt:${dSeed}:${bi}:a`) * TAU;
      } else {
        bIncl = (bi === 0 ? 0.07 : (bi % 2 ? -1 : 1) * (0.06 + 0.045 * bi)) * dTilt;
        bAsc = bi === 0 ? 0 : 0.6 + bi * 1.15;
      }
      ct = Math.cos(bIncl); st = Math.sin(bIncl); bca = Math.cos(bAsc); bsa = Math.sin(bAsc);
      let rbc2 = bc2, rbc3 = bc3, rbc4 = bc4, rpk = null, rpv = null;
      if (dRandCol) {
        const bh = hash(`dc:${dColSeed}:${bi}:h`) * 360, bs = 0.68 + 0.24 * hash(`dc:${dColSeed}:${bi}:s`);
        const base = hslHex(bh, bs, 0.68), mid = hslHex((bh + 14) % 360, bs * 0.9, 0.50), dark = hslHex((bh + 24) % 360, bs * 0.8, 0.30);
        const hi = hslHex(bh, bs * 0.65, 0.88), d1 = hslHex(bh, bs * 0.85, 0.62);
        rbc2 = base; rbc3 = mid; rbc4 = dark;
        if (G) {
          const bPal = [hi, d1, base, mid, ink ? TH.bg : '#000000', dark];
          rpk = bPal.join();
          const bv = bPal.map(hex3);
          if (bv.every(Boolean)) rpv = bv.flat();
        }
      }
      const bl = belt.rocks, n = bl.length, BX = belt.X, BY = belt.Y, BS = belt.S, BK = belt.K, cnt = belt.cnt, ord = belt.ord, dc = belt.dc || 0;
      cnt.fill(0); nr = (R * belt.c) / 1.45;
      const rz = Math.max(0.55, Math.min(1, (R * kz) / 330)), kr = (ink ? PAPER.rock : 1) * (1 + BELT_NEAR.size * nb), sq = 1.7 * rz * kr, rb = 1.8 * rz * kr, zz = (rz - 0.55) / 0.45;
      const sz = (R * kz * belt.c) / 1.45, thin = sz >= 110 ? 1 : Math.pow(sz / 110, 1.5);
      const frac = (0.75 + 0.25 * zz) * thin * (1 + BELT_NEAR.more * nb), af = (1 + 0.33 * zz) * (1 + BELT_NEAR.light * nb), nf = 0.45 + BELT_NEAR.far * nb;
      const HZ = null;
      if (HZ) {
        const hz = belt.haze || (belt.haze = makeHaze(belt, belt === this.belt ? BELT_HAZE.n1 : BELT_HAZE.n2)), HF = HZ.F, ha = BELT_HAZE.a * nb, d2 = dp * dp;
        for (let i = 0; i < hz.length && ho + 8 <= HF.length; i++) {
          const h = hz[i], th = h.a0 + h.w * t, ca = Math.cos(th), sa = Math.sin(th), rr = (h.r + dc) * R, yy = h.y * R;
          let p = fast(ca * rr, yy, sa * rr);
          if (p.x < -1e4) continue;
          const px = p.x, py = p.y, pn = p.near;
          let sxx = 0.25, sxy = 0, syy = 0.25, gone = false;
          for (let j = 0; j < 3 && !gone; j++) {
            const L = (j === 0 ? h.lt : j === 1 ? h.lr : h.lv) * R;
            p = j === 0 ? fast(ca * rr - sa * L, yy, sa * rr + ca * L) : j === 1 ? fast(ca * (rr + L), yy, sa * (rr + L)) : fast(ca * rr, yy + L, sa * rr);
            if (p.x < -1e4) gone = true;
            else { const dx = p.x - px, dy = p.y - py; sxx += dx * dx; sxy += dx * dy; syy += dy * dy; }
          }
          if (gone) continue;
          const ex = 3 * Math.sqrt(sxx), ey = 3 * Math.sqrt(syy), big = Math.max(ex / W, ey / H);
          if (big > 0.6 || px + ex < 0 || py + ey < 0 || px - ex > W || py - ey > H) continue;
          const al = ha * h.al * (0.5 + 0.5 * pn) * Math.min(1, (0.6 - big) / 0.35), det = sxx * syy - sxy * sxy;
          if (al < 0.002 || !(det > 0)) continue;
          HF[ho] = px * dp; HF[ho + 1] = py * dp; HF[ho + 2] = ex * dp; HF[ho + 3] = ey * dp;
          HF[ho + 4] = syy / det / d2; HF[ho + 5] = -sxy / det / d2; HF[ho + 6] = sxx / det / d2; HF[ho + 7] = al; ho += 8;
          if (px - ex < x0) x0 = px - ex; if (px + ex > x1) x1 = px + ex; if (py - ey < y0) y0 = py - ey; if (py + ey > y1) y1 = py + ey;
        }
      }
      const rec = GB && G.pgB ? this.beltRec(G, belt, t) : null;
      if (rec) {
        const U = rec.U, rm = (belt.c + dc + 0.42) * 1.04 * R / 0.99144, hm = 0.12 * R;
        U[0] = t - rec.tb; U[1] = bca; U[2] = bsa; U[3] = dThk; U[4] = ct; U[5] = st; U[6] = PD; U[7] = kz; U[8] = this.cx; U[9] = this.cy; U[10] = R; U[11] = dc;
        U[12] = cy; U[13] = sy; U[14] = cpi; U[15] = spi; U[16] = nr; U[17] = frac; U[18] = af; U[19] = nf;
        U[20] = ink ? 1 : 0; U[21] = ink ? PAPER.rockA : 0; U[22] = sq; U[23] = rb; U[24] = 0; U[25] = ink ? PAPER.halo * rz : 0; U[26] = dp; U[27] = beltA;
        if (fr) { U[28] = fr.ex; U[29] = fr.ey; U[30] = fr.ez; U[31] = fr.f; U[32] = fr.cr; U[33] = fr.sr; U[34] = fr.nz; U[35] = fr.dref; U[36] = frw; U[37] = 1; } else U[37] = 0;
        let ok = true, qx0 = Infinity, qy0 = Infinity, qx1 = -Infinity, qy1 = -Infinity;
        for (let j = 0; j < 48 && ok; j++) {
          const a = (j >> 1) * (TAU / 24), p = fast(Math.cos(a) * rm, j & 1 ? hm : -hm, Math.sin(a) * rm);
          if (PD + p.z < 200) ok = false;
          else { if (p.x < qx0) qx0 = p.x; if (p.x > qx1) qx1 = p.x; if (p.y < qy0) qy0 = p.y; if (p.y > qy1) qy1 = p.y; }
        }
        if (!ok) { qx0 = qy0 = -1e5; qx1 = qy1 = 1e5; }
        if (qx0 - 12 < x0) x0 = qx0 - 12; if (qx1 + 12 > x1) x1 = qx1 + 12; if (qy0 - 12 < y0) y0 = qy0 - 12; if (qy1 + 12 > y1) y1 = qy1 + 12;
        rec.pk = rpk; rec.pv = rpv;
        BJ.push(rec); nr = R; continue;
      }
      for (let i = 0; i < n; i++) {
        const b = bl[i], D = b.d, vis = (frac * D - b.u + 0.085) / 0.25;
        if (vis <= 0) { BK[i] = 255; continue; }
        const th = b.a0 + b.w * t, ca = Math.cos(th), sa = Math.sin(th);
        const rr = (b.r + dc) * (1 + b.e * (ca * b.pc - sa * b.ps)) * R, p = fast(ca * rr, (b.y + b.yi * (sa * b.pc - ca * b.ps)) * R * dThk, sa * rr);
        if (p.x < -4 || p.y < -4 || p.x > W + 4 || p.y > H + 4) { BK[i] = 255; continue; }
        const lv = Math.min(9, Math.floor(10 * Math.min(1, b.al * af * (0.7 + 0.4 * D) * Math.min(1, vis) * (nf + (1 - nf) * p.near))));
        BX[i] = p.x; BY[i] = p.y; BS[i] = (fr ? (b.big ? scw(p.sc) : Math.min(scw(p.sc), 1.5)) : 1) * (b.big === 2 ? rb * 1.35 : b.big ? rb * 0.92 : sq) * b.s * (0.84 + 0.28 * p.near);
        BK[i] = b.tone * 30 + b.big * 10 + lv; cnt[BK[i] + 1]++;
        if (F) { if (p.x < x0) x0 = p.x; if (p.x > x1) x1 = p.x; if (p.y < y0) y0 = p.y; if (p.y > y1) y1 = p.y; }
      }
      for (let k = 1; k <= 90; k++) cnt[k] += cnt[k - 1];
      for (let i = 0; i < n; i++) if (BK[i] !== 255) ord[cnt[BK[i]]++] = i;
      for (let pass = ink && PAPER.halo > 0 ? 0 : 1; pass < 2; pass++) {
        for (let k = 0, s = 0; k < 90; k++) {
          const e = cnt[k];
          if (e === s) continue;
          const tn = (k / 30) | 0, big = k % 30 >= 10, al0 = ((k % 10) + 0.5) / 10, al = (ink ? PAPER.rockA + (1 - PAPER.rockA) * al0 : al0) * beltA;
          if (pass === 0) {
            const hz = PAPER.halo * rz;
            if (F) for (let j = s; j < e; j++) { const i = ord[j], z = BS[i], off = big ? 0 : z * 0.5; F[o] = (BX[i] + off) * dp; F[o + 1] = (BY[i] + off) * dp; F[o + 2] = ((big ? z : z * 0.564) + hz) * dp; F[o + 3] = 0.85 * al; F[o + 4] = 9; o += 5; }
            else { ctx.fillStyle = this.theme().bg; ctx.globalAlpha = 0.85 * al; for (let j = s; j < e; j++) { const i = ord[j], z = BS[i], off = big ? 0 : z * 0.5; ctx.beginPath(); ctx.arc(BX[i] + off, BY[i] + off, (big ? z : z * 0.564) + hz, 0, TAU); ctx.fill(); } }
            s = e; continue;
          }
          if (F) {
            const kk = BELT_INK[tn] + 1;
            if (big) for (let j = s; j < e; j++) { const i = ord[j]; F[o] = BX[i] * dp; F[o + 1] = BY[i] * dp; F[o + 2] = BS[i] * dp; F[o + 3] = al; F[o + 4] = kk; o += 5; }
            else for (let j = s; j < e; j++) { const i = ord[j], z = BS[i]; F[o] = (BX[i] + z * 0.5) * dp; F[o + 1] = (BY[i] + z * 0.5) * dp; F[o + 2] = z * 0.564 * dp; F[o + 3] = al; F[o + 4] = kk; o += 5; }
            s = e; continue;
          }
          ctx.fillStyle = tn === 0 ? rbc2 : tn === 1 ? rbc3 : rbc4; ctx.globalAlpha = al;
          if (big) for (let j = s; j < e; j++) { const i = ord[j]; ctx.beginPath(); ctx.arc(BX[i], BY[i], BS[i], 0, TAU); ctx.fill(); }
          else for (let j = s; j < e; j++) { const i = ord[j], z = BS[i]; if (z < 1.6) ctx.fillRect(BX[i], BY[i], z, z); else { ctx.beginPath(); ctx.arc(BX[i] + z * 0.5, BY[i] + z * 0.5, z * 0.564, 0, TAU); ctx.fill(); } }
          s = e;
        }
      }
      ctx.globalAlpha = 1; nr = R;
    }
    if (G && (o || BJ.length || ho)) {
      const gl = G.gl, cw = this.canvas.width, ch = this.canvas.height;
      if (G.c.width !== cw || G.c.height !== ch) { G.c.width = cw; G.c.height = ch; }
      const bx = Math.max(0, Math.floor((x0 - 4) * dp)), by = Math.max(0, Math.floor((y0 - 4) * dp));
      const bw = Math.min(cw, Math.ceil((x1 + 6) * dp)) - bx, bh = Math.min(ch, Math.ceil((y1 + 6) * dp)) - by;
      if (bw > 0 && bh > 0) {
        gl.viewport(0, 0, cw, ch); gl.scissor(bx, ch - by - bh, bw, bh); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT);
        if (ho) {
          const Z = G.hz;
          gl.useProgram(Z.pg); gl.bindVertexArray(Z.vao); gl.uniform2f(Z.uS, cw, ch); gl.uniform3fv(Z.uP, Z.col);
          gl.bindBuffer(gl.ARRAY_BUFFER, Z.ib); gl.bufferData(gl.ARRAY_BUFFER, Z.F.subarray(0, ho), gl.STREAM_DRAW);
          gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, ho / 8);
        }
        if (o) {
          gl.useProgram(G.pg); gl.bindVertexArray(G.vaoA); gl.uniform2f(G.uS, cw, ch);
          gl.bindBuffer(gl.ARRAY_BUFFER, G.ib); gl.bufferData(gl.ARRAY_BUFFER, F.subarray(0, o), gl.STREAM_DRAW);
          gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, o / 5);
        }
        if (BJ.length) {
          gl.useProgram(G.pgB); gl.uniform2f(G.uSB, cw, ch);
          if (G.palB !== G.pal) { gl.uniform3fv(G.uPB, G.pv); G.palB = G.pal; }
          for (const rec of BJ) {
            const pkUse = rec.pk || G.pal, pvUse = rec.pv || G.pv;
            if (pvUse && G.palB !== pkUse) { gl.uniform3fv(G.uPB, pvUse); G.palB = pkUse; }
            gl.bindVertexArray(rec.vao);
            if (ink && PAPER.halo > 0) { rec.U[24] = 1; gl.uniform4fv(G.uU, rec.U); gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, rec.n); rec.U[24] = 0; }
            gl.uniform4fv(G.uU, rec.U); gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, rec.n);
          }
        }
        ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over';
        ctx.drawImage(G.c, bx, by, bw, bh, bx, by, bw, bh); ctx.restore();
      }
    }
    ctx.globalAlpha = 1;
    if (!tr.pick && !this.intro) {
      if (++tr.f > 30 && tr.f <= 110) (tr.f > 70 ? tr.cv : tr.gl).push(performance.now() - a0);
      const med = (L) => (L.length ? L.sort((a, b) => a - b)[L.length >> 1] : Infinity);
      if (tr.f === 70 && this.bgl && med(tr.gl) <= 3) {
        tr.pick = 'gl';
        this.note(`belts drawn on the graphics card (${med(tr.gl).toFixed(2)} ms a frame${this.bgl.pgB && this.bgl.gb.size ? ', every rock worked out there too' : ''})`);
      } else if (tr.f >= 110 || (tr.f > 30 && !this.bgl)) {
        const had = !!this.bgl, g = med(tr.gl), v = med(tr.cv);
        tr.pick = had && g <= v ? 'gl' : 'cv';
        if (tr.pick === 'cv' && had) { this.dropGL(); this.glOff = true; }
        this.note(had ? `belts drawn ${tr.pick === 'gl' ? 'on the graphics card' : 'the canvas way'} (${g.toFixed(2)} vs ${v.toFixed(2)} ms a frame)` : 'belts drawn the canvas way (no WebGL 2 here)');
      }
    }
  }
  dropGL() {
    this.dropJobGL();
    const G = this.bgl; this.bgl = null;
    if (G) { G.c.given = true; try { const x = G.gl.getExtension('WEBGL_lose_context'); if (x) x.loseContext(); } catch {   } }
  }
  dotsGL() {
    const G = this.bgl, ctx = this.ctx;
    if (!G || !G.dot || this.glOff || ctx.globalCompositeOperation !== 'source-over' || !ctx.imageSmoothingEnabled || (ctx.imageSmoothingQuality && ctx.imageSmoothingQuality !== 'low')) return null;
    const T = ctx.getTransform ? ctx.getTransform() : null;
    if (!T || T.b || T.c || T.e || T.f || Math.abs(T.a - T.d) > 1e-9) return null;
    const D = this.dq || (this.dq = { F: new Float32Array(9 * 4096), o: 0, ov: [], sk: [], dp: 1, G: null, open: false });
    D.dp = T.a; D.G = G;
    return D;
  }
  dotsRoom(D, n) {
    if (D.F.length >= D.o + 9 * n) return;
    const F = new Float32Array(Math.max(D.F.length * 2, D.o + 9 * n)); F.set(D.F.subarray(0, D.o)); D.F = F;
  }
  dotsCov(G, cw, ch) {
    const X = G.dot, gl = G.gl;
    if (!X || X.cov === false) return false;
    let cv = X.cov;
    if (cv && cv.w === cw && cv.h === ch) return true;
    try {
      if (!cv) cv = X.cov = { tex: gl.createTexture(), fb: gl.createFramebuffer(), w: 0, h: 0 };
      gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, cv.tex);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.R8, cw, ch, 0, gl.RED, gl.UNSIGNED_BYTE, null);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.NEAREST); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.NEAREST);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      gl.bindTexture(gl.TEXTURE_2D, null); gl.activeTexture(gl.TEXTURE0);
      gl.bindFramebuffer(gl.FRAMEBUFFER, cv.fb); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, cv.tex, 0);
      const ok = gl.checkFramebufferStatus(gl.FRAMEBUFFER) === gl.FRAMEBUFFER_COMPLETE;
      gl.bindFramebuffer(gl.FRAMEBUFFER, null);
      if (!ok) { X.cov = false; return false; }
      cv.w = cw; cv.h = ch;
      return true;
    } catch { X.cov = false; return false; }
  }
  dotRGB(c, k) {
    const M = k === 0 ? this.dotCG || (this.dotCG = new Map()) : this.dotC || (this.dotC = new Map());
    let v = M.get(c);
    if (v) return v;
    if (M.size > 256) M.clear();
    if (k === 0) { const n = parseInt(String(c).slice(1), 16); v = [(n >> 16) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255, 1]; }
    else {
      const g = this.cssG || (this.cssG = document.createElement('canvas').getContext('2d'));
      g.fillStyle = '#000000'; g.fillStyle = c;
      const s = String(g.fillStyle), h = hex3(s), m = h ? null : /^rgba?\(([^)]+)\)$/i.exec(s), p = m ? m[1].split(',').map(Number) : null;
      v = h ? [h[0], h[1], h[2], 1] : p && p.length >= 3 ? [p[0] / 255, p[1] / 255, p[2] / 255, p.length > 3 ? p[3] : 1] : [0, 0, 0, 1];
    }
    M.set(c, v);
    return v;
  }
  pcS() {
    const X = this.pcx;
    if (!X) return -1;
    const s = smooth01(((this.wnow || performance.now()) - X.at) / SET_XF);
    if (s >= 1) { this.pcx = null; return -1; }
    return (X.s = s);
  }
  mixCol(a, b, s) {
    const q = Math.round(Math.max(0, Math.min(1, s)) * 32), K = this.mixM || (this.mixM = new Map()), key = `${a}\u0001${b}\u0001${q}`;
    let c = K.get(key);
    if (c) return c;
    if (K.size > 512) K.clear();
    const A = this.dotRGB(a, 3), B = this.dotRGB(b, 3), m = (j) => Math.max(0, Math.min(255, Math.round((A[j] + (B[j] - A[j]) * (q / 32)) * 255)));
    c = `#${((1 << 24) | (m(0) << 16) | (m(1) << 8) | m(2)).toString(16).slice(1)}`;
    K.set(key, c);
    return c;
  }
  pcMix(i0, i1, ink) {
    const X = this.pcx, a = X.palW[i0], b = this.palette[i1];
    return this.mixCol(ink ? inkOf(a) : a, ink ? inkOf(b) : b, X.s);
  }
  dotsFlush(D) {
    const ctx = this.ctx, G = D.G, X = G && G.dot, V = D.ov, F = D.F, N = D.o / 9;
    D.open = false;
    let i0 = 0, vi = 0;
    const run = (P) => { while (vi < V.length && V[vi].at <= P) { ctx.globalAlpha = 1; V[vi++].fn(); } };
    if (N && X && this.bgl === G) {
      const gl = G.gl, cw = ctx.canvas.width, ch = ctx.canvas.height, L = X.L;
      if (G.c.width !== cw || G.c.height !== ch) { G.c.width = cw; G.c.height = ch; }
      gl.useProgram(X.pg); gl.bindVertexArray(X.vao); gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, X.tex);
      const gs = this.dotGlow('#ffffff');
      if (X.src !== gs) { gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false); gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, gs); X.src = gs; }
      gl.uniform2f(X.uS, cw, ch); gl.uniform1i(X.uT, 0); gl.uniform1i(X.uU, 1); gl.viewport(0, 0, cw, ch);
      gl.bindBuffer(gl.ARRAY_BUFFER, X.ib); gl.bufferData(gl.ARRAY_BUFFER, F.subarray(0, D.o), gl.STREAM_DRAW);
      const B = this.dqB || (this.dqB = new Float32Array(4));
      const box = (j) => {
        const o = j * 9, x = F[o], y = F[o + 1], s = F[o + 2], k = F[o + 3];
        if (k > 3.5) { B[0] = x; B[1] = y; B[2] = x + s; B[3] = y + s; } else if (k > 2.5) { B[0] = x - 1; B[1] = y - 1; B[2] = x + s + 1; B[3] = y + s + 1; } else { const e = k < 0.5 ? s : s + F[o + 4] + 1; B[0] = x - e; B[1] = y - e; B[2] = x + e; B[3] = y + e; }
      };
      if (V.length) {
        const CS = 64, gx = Math.ceil(cw / CS) + 1, gy = Math.ceil(ch / CS) + 1, nc = gx * gy;
        const hd = this.dqH && this.dqH.length >= nc ? this.dqH : (this.dqH = new Int32Array(nc)), eo = this.dqE || (this.dqE = []), en = this.dqN || (this.dqN = []);
        hd.fill(-1, 0, nc); eo.length = 0; en.length = 0;
        let left = 0;
        for (let i = 0; i < V.length; i++) {
          const v = V[i]; v.c = false; v.x0 -= 1; v.y0 -= 1; v.x1 += 1; v.y1 += 1;
          const c0 = Math.max(0, Math.floor(v.x0 / CS)), c1 = Math.min(gx - 1, Math.floor(v.x1 / CS)), r0 = Math.max(0, Math.floor(v.y0 / CS)), r1 = Math.min(gy - 1, Math.floor(v.y1 / CS));
          if (c0 > c1 || r0 > r1 || v.at >= N) continue;
          left++;
          for (let r = r0; r <= r1; r++) for (let c = c0; c <= c1; c++) { const q = r * gx + c; eo.push(i); en.push(hd[q]); hd[q] = eo.length - 1; }
        }
        for (let j = V[0].at; j < N && left > 0; j++) {
          box(j);
          const ax = B[0], ay = B[1], bx = B[2], by = B[3];
          const c0 = Math.max(0, Math.floor(ax / CS)), c1 = Math.min(gx - 1, Math.floor(bx / CS)), r0 = Math.max(0, Math.floor(ay / CS)), r1 = Math.min(gy - 1, Math.floor(by / CS));
          for (let r = r0; r <= r1; r++) for (let c = c0; c <= c1; c++) for (let q = hd[r * gx + c]; q >= 0; q = en[q]) {
            const v = V[eo[q]];
            if (!v.c && v.at <= j && ax < v.x1 && bx > v.x0 && ay < v.y1 && by > v.y0) { v.c = true; left--; }
          }
        }
      }
      const from = (p) => { gl.vertexAttribPointer(L[1], 4, gl.FLOAT, false, 36, p * 36); gl.vertexAttribPointer(L[3], 1, gl.FLOAT, false, 36, p * 36 + 16); gl.vertexAttribPointer(L[2], 4, gl.FLOAT, false, 36, p * 36 + 20); };
      const SK = D.sk, cv = X.cov;
      const seg = (i1) => {
        let ax = Infinity, ay = Infinity, bx = -Infinity, by = -Infinity;
        for (let j = i0; j < i1; j++) { box(j); if (B[0] < ax) ax = B[0]; if (B[1] < ay) ay = B[1]; if (B[2] > bx) bx = B[2]; if (B[3] > by) by = B[3]; }
        const x0 = Math.max(0, Math.floor(ax)), y0 = Math.max(0, Math.floor(ay)), x1 = Math.min(cw, Math.ceil(bx)), y1 = Math.min(ch, Math.ceil(by));
        if (x1 > x0 && y1 > y0) {
          gl.scissor(x0, ch - y1, x1 - x0, y1 - y0); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT);
          let j0 = i0;
          if (i0 === 0 && SK.length && cv) {
            gl.activeTexture(gl.TEXTURE1);
            let zs = -1, ze = -1;
            for (let r = 0; r < SK.length; r += 3) {
              const s0 = SK[r], m0 = SK[r + 1], e0 = SK[r + 2];
              gl.bindFramebuffer(gl.FRAMEBUFFER, cv.fb); gl.bindTexture(gl.TEXTURE_2D, null);
              if (zs >= 0) { gl.blendFunc(gl.ZERO, gl.ZERO); from(zs); gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, ze - zs); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); }
              from(s0); gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, m0 - s0);
              gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.bindTexture(gl.TEXTURE_2D, cv.tex);
              from(m0); gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, e0 - m0);
              zs = s0; ze = m0; j0 = e0;
            }
            gl.bindFramebuffer(gl.FRAMEBUFFER, cv.fb); gl.bindTexture(gl.TEXTURE_2D, null);
            gl.blendFunc(gl.ZERO, gl.ZERO); from(zs); gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, ze - zs); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
            gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.activeTexture(gl.TEXTURE0);
          }
          if (i1 > j0) { from(j0); gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, i1 - j0); }
          ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over';
          ctx.drawImage(G.c, x0, y0, x1 - x0, y1 - y0, x0, y0, x1 - x0, y1 - y0); ctx.restore();
        }
        i0 = i1;
      };
      let ns = 0;
      for (let i = 0; i < V.length; i++) { const v = V[i]; if (!v.c || i < vi) continue; if (v.at > i0) { seg(v.at); ns++; } run(v.at); }
      if (N > i0) seg(N);
      gl.bindVertexArray(null);
      if (ns > 4 + (N - (SK.length ? SK[SK.length - 1] : 0)) / 96) this.dqOff = (this.lastT || 0) + 1000;
    }
    run(Infinity);
    D.o = 0; V.length = 0; D.sk.length = 0; ctx.globalAlpha = 1;
  }
  drawSky(t, W, H) {
    const fr = this.fr;
    if (fr && fr.roll) { const c = this.ctx; c.save(); c.translate(this.cx, this.cy); c.rotate(fr.roll); c.translate(-this.cx, -this.cy); try { this.drawSky0(t, W, H); } finally { c.restore(); } return; }
    this.drawSky0(t, W, H);
  }
  drawSky0(t, W, H) {
    const ctx = this.ctx;
    const F = this.sky, ox = -((((-this.yaw * SKY_PX) % F.width) + F.width) % F.width), oy = (H - F.height) / 2 + this.pitch * 110;
    const ink = this.theme().ink, sk = ink ? PAPER.stars : 1;
    let Fi = ink ? this.inkSky(F) : F;
    const X = this.starX;
    if (X && X.at && X.old.width === Fi.width && X.old.height === Fi.height) {
      const f = 1 - smooth01((performance.now() - X.at) / SET_XF);
      if (f > 0.004) {
        const M = X.mix || (X.mix = document.createElement('canvas'));
        if (X.mixAt !== this.wnow || M.width !== Fi.width || M.height !== Fi.height) {
          if (M.width !== Fi.width || M.height !== Fi.height) { M.width = Fi.width; M.height = Fi.height; }
          const g = M.getContext('2d');
          g.setTransform(1, 0, 0, 1, 0, 0); g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1; g.clearRect(0, 0, M.width, M.height);
          g.globalAlpha = f; g.drawImage(X.old, 0, 0); g.globalCompositeOperation = 'lighter'; g.globalAlpha = 1 - f; g.drawImage(Fi, 0, 0);
          g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1; X.mixAt = this.wnow;
        }
        Fi = M;
      } else this.starX = null;
    }
    const ck = this.crisp || 0, d = this.dpr, qx = Math.round(ox * d) / d, qy = Math.round(oy * d) / d;
    const lay = this.fr ? (g, x, y) => { for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) g.drawImage(Fi, x + dx * F.width, y + dy * F.height); }
      : (g, x, y) => { g.drawImage(Fi, x, y); if (F.width + x < W) g.drawImage(Fi, F.width + x, y); };
    if (ck > 0.01 && ck < 0.99) {
      const M = this.skyMix || (this.skyMix = document.createElement('canvas')), mw = Math.round(W * d), mh = Math.round(H * d);
      if (M.width !== mw || M.height !== mh) { M.width = mw; M.height = mh; }
      const g = M.getContext('2d');
      g.setTransform(1, 0, 0, 1, 0, 0); g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1; g.clearRect(0, 0, mw, mh);
      g.setTransform(d, 0, 0, d, 0, 0); g.imageSmoothingEnabled = true; g.globalAlpha = 1 - ck; lay(g, qx, qy);
      g.globalCompositeOperation = 'lighter'; g.imageSmoothingEnabled = false; g.globalAlpha = ck; lay(g, qx, qy);
      g.globalCompositeOperation = 'source-over'; g.imageSmoothingEnabled = true; g.globalAlpha = 1;
      ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = sk; ctx.drawImage(M, 0, 0); ctx.restore();
      this.skyMixAt = performance.now();
    } else if (ck >= 0.99) {
      ctx.globalAlpha = sk; ctx.imageSmoothingEnabled = false; lay(ctx, qx, qy); ctx.imageSmoothingEnabled = true;
    } else { ctx.globalAlpha = sk; lay(ctx, qx, qy); }
    const TB = this.tbk || (this.tbk = Array.from({ length: 64 }, () => []));
    for (const L of TB) L.length = 0;
    const tnow = this.wnow || performance.now(), TO = this.twOut, tout = TO ? 1 - smooth01((tnow - TO.at) / SET_XF) : 0;
    if (TO && tout <= 0.004) this.twOut = null;
    const twA = (s, m) => {
      let sx = s.x + qx; if (sx < 0) sx += F.width;
      if (sx > W && !this.fr) return;
      sx = Math.round(sx * d) / d;
      let k = m;
      if (s.at) { const u = smooth01((tnow - s.at) / SET_XF); if (u >= 1) s.at = 0; else k *= u; }
      const a = sk * s.a * 0.7 * k;
      if (a > 0.004) TB[stepOf(a)].push(sx, Math.round((s.y + qy) * d) / d, s.big ? 2 : 1);
    };
    for (const s of this.twinkle) twA(s, 1);
    if (TO && tout > 0.004) for (const s of TO.L) twA(s, tout);
    fillSteps(ctx, TB, C.text);
    if (this.bandImg && this.bandAt) {
      const Bi = ink ? this.inkBand(this.bandImg) : this.bandImg, L = Bi.width, th = BAND_TILT, ax = Math.cos(th), ay = Math.sin(th), mx = W / 2, my = H / 2;
      let q = null;
      for (const kk of [-1, 0, 1]) {
        const qx = this.bandAt.x + ox + kk * F.width, qy = this.bandAt.y + oy, d = Math.abs((mx - qx) * ay - (my - qy) * ax);
        if (!q || d < q.d) q = { d, qx, qy };
      }
      const along = (mx - q.qx) * ax + (my - q.qy) * ay, s = ((along % L) + L) % L;
      const sx = q.qx + ax * (along - s), sy = q.qy + ay * (along - s);
      for (const j of [-1, 0, 1]) { ctx.save(); ctx.translate(sx + ax * L * j, sy + ay * L * j); ctx.rotate(th); ctx.drawImage(Bi, 0, -Bi.height / 2); ctx.restore(); }
    }
    ctx.globalAlpha = 1;
    if (this.cx !== undefined) {
      const R = (this.outerMax || 1.8 * (this.rmax || 400)) * (this.k || 1) * (this.zoomLand || this.zoom || 1) * PAPER.clearR, q = Math.sin(REST_PITCH);
      const sd = ink ? 1 : 1 + 1.0 * Math.max(0, settingOf(this.plugin.settings, 'stars') / 100 - 1), Rd = ink ? R * CLEAR_GROW : Math.min(R, 0.9 * W) * CLEAR_D.grow;
      const zL0 = this.zoomLand || 0, zL = zL0 * CLEAR_FULL, zM = this.zoomMin || 0, zu = zL0 > 0 && zM > 0 && zL > zM * 1.0001 && this.zoom < zL ? Math.min(1, Math.log(zL / this.zoom) / Math.log(zL / zM) / 0.67) : 0, zf = 1 - zu * zu * (3 - 2 * zu);
      const ck = Math.min(ink ? 0.8 : 0.92, (ink ? 1 : 0.9) * PAPER.clear * sd * Math.max(0, Math.min(1, (W - (ink ? R : Math.min(R, 0.63 * W))) / (0.5 * W)))), fwk = this.glowKeep() * zf;
      if (Rd > 4 && ck * fwk > 0.01 && !ink) this.clearSky(ctx, Rd, q, ck, fwk);
      else if (Rd > 4 && ck * fwk > 0.01) {
        const bg = this.theme().bg, ckf = ck * fwk;
        ctx.save(); ctx.translate(this.cx, this.cy); ctx.scale(1, q);
        const gr = ctx.createRadialGradient(0, 0, 0, 0, 0, Rd);
        clearStops(gr, ckf, (a) => rgba(bg, a));
        ctx.fillStyle = gr; ctx.fillRect(-Rd, -Rd, 2 * Rd, 2 * Rd); ctx.restore();
      }
    }
    this.skyOx = ox; this.skyOy = oy;
    this.drawSkyEggs(ox, oy);
  }
  clearSky(ctx, R, q, ck, fw = 1) {
    const dpr = this.dpr || 1, cx = this.cx, cy = this.cy, B = this.back || {}, bg = this.theme().bg;
    const X0 = Math.max(0, Math.floor((cx - R) * dpr)), Y0 = Math.max(0, Math.floor((cy - q * R) * dpr));
    const pw = Math.min(Math.ceil(this.W * dpr), Math.ceil((cx + R) * dpr)) - X0, ph = Math.min(Math.ceil(this.H * dpr), Math.ceil((cy + q * R) * dpr)) - Y0;
    if (pw < 2 || ph < 2) return;
    const key = `${X0}|${Y0}|${pw}|${ph}|${R.toFixed(1)}|${q.toFixed(4)}|${ck.toFixed(3)}|${cx.toFixed(2)}|${cy.toFixed(2)}|${B.lcx}|${bg}|${B.G ? B.G.sig : ''}`;
    let Q = this.clearQ;
    if (!Q || Q.key !== key || Q.LB !== B.LB || Q.lift !== this.lift || (B.LB && B.LB.from)) {
      const cv = (Q && Q.cv) || document.createElement('canvas'), fw = Math.ceil(this.W * dpr), fh = Math.ceil(this.H * dpr);
      if (cv.width !== fw || cv.height !== fh) { cv.width = fw; cv.height = fh; }
      const g = cv.getContext('2d'), main = this.ctx;
      g.setTransform(1, 0, 0, 1, 0, 0); g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1; g.clearRect(0, 0, pw, ph);
      g.setTransform(dpr, 0, 0, dpr, -X0, -Y0);
      this.ctx = g;
      const G = B.G, ga = G && G.a; if (G) G.a = G.aR;
      try { this.paintBack(); } finally { this.ctx = main; if (G) G.a = ga; }
      g.globalCompositeOperation = 'destination-in'; g.translate(cx, cy); g.scale(1, q);
      const gr = g.createRadialGradient(0, 0, 0, 0, 0, R);
      clearStops(gr, ck, (a) => `rgba(0,0,0,${Math.max(0, Math.min(1, a))})`, CLEAR_D.f0);
      g.fillStyle = gr; g.fillRect(-R, -R, 2 * R, 2 * R);
      g.setTransform(1, 0, 0, 1, 0, 0); g.globalCompositeOperation = 'source-over';
      Q = this.clearQ = { key, cv, LB: B.LB, lift: this.lift };
    }
    ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = fw; ctx.drawImage(Q.cv, 0, 0, pw, ph, X0, Y0, pw, ph); ctx.restore();
  }
  frame(t) {
    const ctx = this.ctx, W = this.W, H = this.H;
    this.wnow = performance.now();
    {
      const ev = this.evv || (this.evv = {}), dt = Math.min(100, Math.max(0, this.wnow - (this.evT || this.wnow))), k = 1 - Math.exp(-dt / SET_EASE);
      this.evT = this.wnow;
      for (const key of SET_EASED) { const v = +settingOf(this.plugin.settings, key), e = ev[key]; ev[key] = e === undefined || !isFinite(e) || Math.abs(v - e) < 0.02 ? v : e + (v - e) * k; }
    }
    ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
    const hair = 0.99 / this.dpr, thin = (w) => Math.min(w, hair), thinA = (w) => Math.max(1, Math.min(1.6, (w * this.dpr) / 0.99));
    const S = this.plugin.settings, TH = this.theme();
    this.heldEnd = this.opening() ? this.wnow + HELD_MS : 0;
    ctx.fillStyle = TH.bg; ctx.fillRect(0, 0, W, H);
    const lcx = this.cx || W * 0.5, dk = settingOf(S, 'darkness'), dkE = this.sv('darkness'), lkey = `${lcx.toFixed(1)}|${W}|${H}|${S.theme}|${dkE.toFixed(2)}`;
    if (TH.ink) this.lumSet(dkE);
    const LB0 = this.liftBake(W, H, TH, dk, settingOf(S, 'theme')), LB = Math.abs(dkE - dk) < 0.05 ? LB0 : null;
    if (!LB && this.liftKey !== lkey) {
      const lift = ctx.createRadialGradient(lcx, H * 0.47, 0, lcx, H * 0.47, Math.max(W, H) * LIFT_R);
      for (let i = 0; i <= 10; i++) { const [r, g, b, a] = liftAt(i / 10, TH, 2 * (1 - dkE / 100)); lift.addColorStop(i / 10, `rgba(${Math.round(r)}, ${Math.round(g)}, ${Math.round(b)}, ${a.toFixed(3)})`); }
      this.lift = lift; this.liftKey = lkey;
    }
    this.back = { LB, lcx, G: this.glowFrame(W, H, TH, dk, S) }; this.paintBack(true);
    this.rdy = this.drawReady(t - (this.lastT || t));
    const dtCap = Math.max(34, 2 * (this.paceK || 1) * (this.rafGap || 16.7));
    const dtMs = Math.min(dtCap, Math.max(0, t - (this.lastT || t))); this.lastT = t;
    let black = this.introCam(t, dtMs);
    if ((this.boot || this.dawnOn) && !this.opening() && this.rdy && (this.intro || this.backdropDone(this.bdI || (this.bdI = {})) || (this.bdN = (this.bdN || 0) + 1) > 150)) {
      if (this.boot) this.bootOut();
      if (this.dawnOn) this.dawnCards();
    }
    if (!this.tour && this.tourIdleDue()) this.startTour();
    const hovLock = !!(this.hover && !this.tour && !this.aim);
    const pointing = hovLock || (performance.now() - (this.lastMove || 0) < 2500 && (this.hoverMoon || this.overLabel));
    const dtRun = this.paused ? 0 : dtMs;
    const spinK = settingOf(S, 'spin') / 100, orbSpinK = spinK * (settingOf(S, 'orbitSpin') / 100), stillTo = this.cg ? 1 : 0;
    this.still = (this.still || 0) + (stillTo - (this.still || 0)) * (1 - Math.exp(-dtMs / (stillTo ? 110 : 260)));
    if (Math.abs(this.still - stillTo) < 1e-3) this.still = stillTo;
    const runK = spinK * (1 - this.still);
    const orbRunK = orbSpinK * (1 - this.still); this.mt = this.mt === undefined ? t : this.mt + dtRun * orbRunK; const beltRunK = spinK * (settingOf(S, 'beltSpin') / 100) * (1 - this.still); this.beltT = this.beltT === undefined ? t : this.beltT + dtRun * beltRunK;
    this.bhTime = this.bhTime === undefined ? t : this.bhTime + dtRun;
    const tm = this.mt;
    {
      const sn = this.shown && this.byPath.get(this.shown), hold = sn && sn !== this.hubNode && sn.ring !== undefined ? sn.ring : -1;
      const hv = hovLock && this.hover, hring = hv && hv !== this.hubNode && hv.ring !== undefined ? hv.ring : -1;
      const f = 1 - Math.exp(-dtMs / (hring >= 0 ? 110 : 320)), rs = this.rings;
      const vw = this.tour || this.xit || this.cg || this.fly || this.aim || this.fr ? 0 : (this.spinV || 0);
      for (let i = 0; i < rs.length; i++) {
        const r = rs[i], to = (i === hold || i === hring) ? 1 : 0;
        if (!r.w || (!r.hold && !to)) continue;
        r.hold = (r.hold || 0) + (to - (r.hold || 0)) * f;
        if (Math.abs(r.hold - to) < 1e-3) r.hold = to;
        r.ph = (r.ph || 0) + (r.w * orbRunK + (i === hold || i === hring ? 0 : vw)) * dtMs * r.hold;
      }
    }
    const want = this.canvas.classList.contains('dragging') || this.shown || hovLock ? 0 : SPIN * spinK * (settingOf(S, 'camSpin') / 100);
    this.spinV = this.spinV === undefined ? SPIN * spinK : this.spinV + (want - this.spinV) * Math.min(1, dtMs / (hovLock ? 130 : 450));
    if (Math.abs(this.spinV - want) < 1e-7) this.spinV = want;
    if (this.tour) {
      const tmMode = settingOf(S, 'tourMode');
      if (tmMode === 'auto') this.tourCam();
      else {
        const f = 1 - Math.exp(-dtRun / 900);
        if (tmMode === 'equator') {
          this.yaw += 0.00018 * dtRun;
          this.pitch += (0.26 + 0.07 * Math.sin(this.bhTime / 7500) - this.pitch) * f;
          this.zoom += ((this.zoomLand || 1) - this.zoom) * f;
        } else if (tmMode === 'spiral') {
          this.yaw += 0.00024 * dtRun;
          this.pitch += (0.14 + 0.56 * (0.5 + 0.5 * Math.sin(this.bhTime / 9000)) - this.pitch) * f;
          const tz = (this.zoomLand || 1) * (0.78 + 0.42 * (0.5 + 0.5 * Math.cos(this.bhTime / 11000)));
          this.zoom += (tz - this.zoom) * f;
        } else if (tmMode === 'closeup') {
          this.yaw += 0.00020 * dtRun;
          this.pitch += (0.15 + 0.06 * Math.sin(this.bhTime / 6500) - this.pitch) * f;
          const tz = Math.min(this.zoomMax || 4, Math.max(1.8, (this.zoomLand || 1) * 2.4));
          this.zoom += (tz - this.zoom) * f;
        }
      }
    }
    else if (this.xit) this.tourExit();
    else if (this.cg) this.cgCam();
    else if (this.fly) {
      this.aim = null;
      const F = this.fly; F.at = (F.at || 0) + Math.min(dtMs, 34);
      const k = Math.min(1, F.at / F.dur), e = 1 - Math.pow(1 - k, 3);
      this.yaw = F.from + (F.to - F.from) * e;
      if (k >= 1) this.fly = null;
    } else if (this.aim) {
      const A = this.aim, f = 1 - Math.exp(-dtMs / DRAG_EASE);
      this.yaw += (A.yaw - this.yaw) * f; this.pitch += (A.pitch - this.pitch) * f;
      if (!this.canvas.classList.contains('dragging') && Math.abs(A.yaw - this.yaw) < 5e-4 && Math.abs(A.pitch - this.pitch) < 5e-4) { this.yaw = A.yaw; this.pitch = A.pitch; this.aim = null; }
    } else if (!this.fr) this.yaw += this.spinV * dtRun;
    if (this.zoomTo !== null && !this.intro && !(this.xit && this.xit.soft)) {
      const lz = Math.log(this.zoomTo / this.zoom);
      if (Math.abs(lz) < 2e-4) { this.zoom = this.zoomTo; this.zoomTo = null; this.zoomEnd = performance.now(); } else this.zoom *= Math.exp(lz * (1 - Math.exp(-dtMs / 130)));
    }
    this.spin += 0.000144 * dtRun * spinK;
    const narrow = W < 980;
    const sdt = Math.min(0.05, dtMs / 1000), sx = springStep(this.shift, this.shiftV || 0, this.shown && !narrow ? SHIFT : 0, 8, sdt), sy = springStep(this.shiftY || 0, this.shiftYV || 0, this.shown && !narrow ? SHIFT_UP + (this.cg ? H * (this.cg.up || 0) : 0) : 0, 8, sdt);
    this.shift = sx.x; this.shiftV = sx.v; this.shiftY = sy.x; this.shiftYV = sy.v;
    const cyRest = H * 0.62;
    this.cx = W / 2 + this.shift;
    const HB = this.plugin.hub, G = HB.globe() || {};
    this.tickMorph();
    const R0 = this.rmax || 400, om = this.outerMax || 0, E = this.ext || { x: 1.22 * R0, up: 0.6 * R0, down: 0.8 * R0 };
    const BIG = 1.885;
    this.k = BIG * Math.min((W * 0.9) / E.x, (cyRest - 12) / E.up) * (this.grow || 1);
    if (this.gsTo !== undefined) { const t = Math.max(0, Math.min(1, (performance.now() - (this.gsAt || 0)) / 650)), e = t * t * (3 - 2 * t); this.gsv = this.gsFrom + (this.gsTo - this.gsFrom) * e; if (t >= 1) this.gsTo = undefined; }
    else if (this.gsv === undefined) this.gsv = this.globeScale();
    this.gk = Math.max(1, Math.min(2.6, 0.5 / this.k, (0.075 * (this.globeReach || R0)) / GLOBE_R)) * this.gsv;
    const EA = this.extAll || E, fit = (X) => Math.max(zFloor, Math.min(1, (W * 0.085) / (X.x * this.k), (H * 0.175) / ((X.up + X.down) * this.k)));
    const EO = this.extOpen || EA, landRaw = Math.min(1, (W * 0.5) / (EO.x * this.k), H / ((EO.up + EO.down) * this.k));
    const zFloor = Math.min(ZOOM_MIN, landRaw * ZOOM_OUT_LAND);
    const fitAll = Math.min(1, (W * 0.45) / (EA.x * this.k), (H * 0.45) / (Math.max(EA.up, EA.down) * this.k)), zg = fit(EA);
    this.zoomMin = Math.max(1e-5, Math.min(landRaw, (W * 0.4) / (EA.x * this.k), (H * 0.8) / ((EA.up + EA.down) * this.k)));
    void fitAll; void zg;
    if (this.keepK) {
      const f = this.keepK / (this.k * this.zoom), lim = (z) => Math.max(this.zoomMin, Math.min(this.zoomMax || 14, z * f));
      this.keepK = 0; this.zoom = lim(this.zoom); if (this.zoomTo !== null) this.zoomTo = lim(this.zoomTo);
    }
    { const M = this.morph; if (M && M.kz) { if (this.zoomTo !== null) M.kz = 0; else this.zoom = Math.max(this.zoomMin, Math.min(this.zoomMax || 14, M.kz / this.k)); } }
    if (this.inRings && (!this.extIn || this.extInW !== W)) {
      const L = landRaw < 1 ? -Math.log(landRaw) : 0, rm = Math.max(this.inRmax || R0, (this.inOm || 0) / 1.8), dm = Math.exp((L * L) / (L + 0.5));
      this.extIn = viewExtent(this.inRings, rm, 0, dm, 1); this.extInOld = viewExtent(this.inRings, rm, 0, dm, 0.65); this.extInW = W;
    }
    const capIn = this.extIn ? (W * 0.48) / (this.extIn.x * this.k) : 1, capOld = this.extInOld ? (W * 0.48) / (this.extInOld.x * this.k) : 0;
    void capIn; void capOld;
    this.zoomLand = Math.max(this.zoomMin, landRaw);
    if (this.openOut) { this.openOut = false; this.zoom = this.zoomLand; }
    { const M = this.morph; if (M && M.land && !this.intro) { if (this.zoomTo !== null) M.land = false; else this.zoom = this.zoomLand; } }
    const zm = this.zoomMin, lo = this.zoom < 1 && zm < 1 ? Math.min(1, Math.log(this.zoom) / Math.log(zm)) : 0;
    { const k = Math.max(0, Math.min(1, (lo - 0.3) / 0.5)), want = (settingOf(S, 'quality') === 'balanced' && this.dpr >= 2 ? CRISP_MAX * (1 - k * k * (3 - 2 * k)) : 0) * (this.fr ? 1 - this.fr.w : 1);
      const cn = performance.now(), cdt = this.crispAt ? Math.min(250, cn - this.crispAt) : 1e9; this.crispAt = cn;
      this.crisp = this.crisp == null ? want : this.crisp + (want - this.crisp) * Math.min(1, cdt / 350); if (Math.abs(want - this.crisp) < 0.002) this.crisp = want; }
    const cyC = H / 2 + ((EA.up - EA.down) * this.k * zm) / 2;
    this.cy = H / 2 + (cyC - H / 2) * lo * lo * (3 - 2 * lo) - this.shiftY;
    if (this.fr) this.cy += (H * FREE_CYP - this.shiftY - this.cy) * this.fr.w;
    this.zoomMax = Math.max((3.2 * 1.45) / BIG, Math.min(14, (0.45 * H) / (GLOBE_R * this.gk * this.k)));
    const Lz = this.zoom < 1 ? -Math.log(this.zoom) : 0;
    this.D0 = Math.max(3400, 1.7 * Math.max(1.8 * R0, om)); this.D = this.D0 * Math.exp((Lz * Lz) / (Lz + 0.5));
    if (this.fr) this.frLens();
    const globeColor = G.color || C.text, GB = G.breathe;
    const breathe = GB ? GB.base + GB.amp * Math.sin(t / (GB.per || 500)) : 1;
    const mp = typeof G.beat === 'number' ? Math.min(1, G.beat) : -1;
    let beat = 0;
    if (mp >= 0) {
      const per = 1600 - 700 * mp, bn = Math.floor(t / per), ph = (t % per) / per, k = 0.35 + 0.65 * mp;
      beat = k * Math.min(1, ph / 0.06) * Math.exp(-ph * 5);
      if (bn !== this.beatN) { this.beatN = bn; (this.beats || (this.beats = [])).push({ t0: t, k }); }
    }

    this.sky = { width: Math.max(1, Math.round(W)), height: Math.max(1, Math.round(H)) };
    {
      const Cy0 = Math.cos(this.yaw), Sy0 = Math.sin(this.yaw), Cp0 = Math.cos(this.pitch), Sp0 = Math.sin(this.pitch);
      const KZ0 = this.k * this.zoom, DD0 = this.D || 3400;
      const GR0 = Math.max(GLOBE_R * (this.gk || 1), 1.0);
      this.drawGalaxyBg(this.bhTime, W, H, Cy0, Sy0, Cp0, Sp0, KZ0, DD0, this.cx, this.cy, GR0);
    }
    const pnow = performance.now();
    if (!this.paused && settingOf(S, 'shootingStars') && pnow > (this.nextMeteor || 0)) {
      if (this.nextMeteor) {
        const mx = Math.random() * W, my = Math.random() * H, ang = Math.random() * TAU;
        this.meteor(mx, my, ang, { speed: 0.30 + Math.random() * 0.22, dur: 1100 + Math.random() * 800, w: 1.1 + Math.random() * 0.6, a: 0.55 + Math.random() * 0.35, trail: 850 + Math.random() * 450, sparks: 0.45 });
      }
      this.nextMeteor = pnow + 2200 + Math.random() * 4200;
    }
    this.drawMeteors(pnow);
    const foc = this.focus;
    this.labelHits = [];
    let lp = this.lapse, cut = Infinity, fadeW = 1, rv = null, hideMoons = false;
    if (lp) {
      const e = (performance.now() - lp.t0) / LAPSE_MS;
      if (e >= 1.08) { this.lapse = lp = null; }
      else { const k = Math.min(1, e); cut = lp.from + (lp.to - lp.from) * k * k * (3 - 2 * k) * 0.5 + (lp.to - lp.from) * k * 0.5; fadeW = (lp.to - lp.from) * 0.025; hideMoons = cut < lp.to - fadeW; }
    }
    if (lp) {
      for (const n of this.nodes) {
        const c = n.file && n.file.stat && n.file.stat.ctime;
        if (!c) { n.v = 1; continue; }
        const k = Math.max(0, Math.min(1, (cut - c) / fadeW)); n.v = k * k * (3 - 2 * k);
      }
      rv = this.rings.map(() => 0); for (const n of this.nodes) if (n.ring !== undefined && rv[n.ring] !== undefined) rv[n.ring] = Math.max(rv[n.ring], n.v);
      this.lapsed = true;
    } else if (this.lapsed) { for (const n of this.nodes) n.v = 1; this.lapsed = false; }
    const prox = (px, py, far, close) => { if (this.mouse.x < 0) return 0; const k = Math.max(0, Math.min(1, (far - Math.hypot(px - this.mouse.x, py - this.mouse.y)) / (far - close))); return k * k * (3 - 2 * k); };
    const Cy = Math.cos(this.yaw), Sy = Math.sin(this.yaw), Cp = Math.cos(this.pitch), Sp = Math.sin(this.pitch);
    const KZ = this.k * this.zoom, DD = this.D || 3400, RMX = this.rmax || 400, WV = !!(this.waves && this.waves.length), ccx = this.cx, ccy = this.cy;
    const PJ = this.pj || (this.pj = { x: 0, y: 0, s: 0, near: 0 });
    const FRM = this.fr;
    const pj = (x, y, z) => {
      if (FRM) {
        const xe = x - FRM.ex, ye = y - FRM.ey, ze = z - FRM.ez, xa = xe * Cy + ze * Sy, za = -xe * Sy + ze * Cy, ya = ye * Cp - za * Sp;
        let dz = ye * Sp + za * Cp; const ok = dz >= FRM.nz; if (!ok) dz = FRM.nz;
        const s = FRM.f / dz, rx = (xa * FRM.cr - ya * FRM.sr) * s, ry = (xa * FRM.sr + ya * FRM.cr) * s, m = Math.hypot(rx, ry) || 1, c = !ok ? 6000 / m : m > 4e4 ? 4e4 / m : 1;
        PJ.x = ccx + rx * c; PJ.y = ccy + ry * c; PJ.s = ok ? s : 0; PJ.near = ok ? Math.max(0, Math.min(1, 1 - (dz - FRM.dref + RMX) / (2 * RMX))) : -1;
        if (WV) { const o = this.waveAt(PJ.x, PJ.y); PJ.x += o.x; PJ.y += o.y; }
        return PJ;
      }
      const x1 = x * Cy + z * Sy, z1 = -x * Sy + z * Cy, y2 = y * Cp - z1 * Sp, z2 = y * Sp + z1 * Cp, s = (DD / (DD + z2)) * KZ;
      PJ.x = ccx + x1 * s; PJ.y = ccy + y2 * s; PJ.s = s; PJ.near = Math.max(0, Math.min(1, 1 - (z2 + RMX) / (2 * RMX)));
      if (WV) { const o = this.waveAt(PJ.x, PJ.y); PJ.x += o.x; PJ.y += o.y; }
      return PJ;
    };
    const nodes = this.nodes, rings = this.rings, NR = rings.length, RC = this.rcs, RS = this.rss;
    for (let i = 0; i < NR; i++) { const a = -(rings[i].w || 0) * tm + (rings[i].ph || 0); RC[i] = Math.cos(a); RS[i] = Math.sin(a); }
    this.tmNow = tm;
    this.hoverStar = null;
    if (this.starSystems && this.starSystems.length) {
      let bestStar = null, bestD = Infinity;
      const mxs = this.mouse.x, mys = this.mouse.y, inView = mxs >= 0 && !this.look && !this.lapse;
      for (const sys of this.starSystems) {
        const a = sys.a0 + sys.w * tm, x0 = Math.cos(a) * sys.orbitR, z0 = Math.sin(a) * sys.orbitR;
        const y1 = -z0 * sys.si, z1 = z0 * sys.ci;
        sys.cx = x0 * sys.ca + z1 * sys.sa; sys.cy = y1; sys.cz = -x0 * sys.sa + z1 * sys.ca;
        const p = pj(sys.cx, sys.cy, sys.cz);
        sys.px = p.x; sys.py = p.y; sys.ps = p.s; sys.pn = p.near;
        sys.sr = Math.max(6, sys.starR * p.s);
        if (inView && p.s > 0) {
          const d = Math.hypot(p.x - mxs, p.y - mys), hitR = Math.max(15, sys.sr * 1.35);
          if (d < hitR && d < bestD) { bestD = d; bestStar = sys; }
        }
      }
      this.hoverStar = bestStar;
    }
    const q = this.query, HBk = this.plugin.hub, top = this.topNames(), feat = HBk.allFeatured(), halos = HBk.allHalos();
    if (this.qNodes !== nodes || this.qKey !== q) {
      this.qNodes = nodes; this.qKey = q; this.pNodes = null;
      const hits = [];
      for (const n of nodes) { n.m = q && n.lname.includes(q) ? 1 : 0; if (n.m) hits.push(n); }
      hits.sort((a, b) => b.gdeg - a.gdeg || (a.path < b.path ? -1 : 1));
      for (let i = 0; i < hits.length; i++) hits[i].qr = i;
    }
    if (this.pNodes !== nodes || this.pF !== feat || this.pH !== halos || this.pT !== top) {
      this.pNodes = nodes; this.pF = feat; this.pH = halos; this.pT = top;
      for (const n of nodes) n.promo = 0;
      if (this.big) {
        const lift = (p) => { const n = this.byPath.get(p); if (n) n.promo = 1; }, now0 = Date.now();
        for (const p of feat.keys()) lift(p);
        for (const p of halos.keys()) lift(p);
        for (const p of top) lift(p);
        for (const n of nodes) if ((n.m && n.qr < 200) || (n.file && n.file.stat && now0 - n.file.stat.mtime < 600000)) n.promo = 1;
      }
    }
    const big = this.big;
    let hover = this.stepNodes(foc, WV, Cy, Sy, Cp, Sp, KZ, DD, RMX, ccx, ccy);
    this.ringBuf = this.ringBuf || []; this.ringXY = [];
    const rnk = this.tgl('ringNames', !!settingOf(S, 'ringNames')), PX = this.pcx && this.pcx.tones ? this.pcx : null, rS = PX ? this.pcS() : -1;
    for (let i = 1; i < NR; i++) {
      const ring = rings[i];
      if (!ring.line) continue;
      const rvk = rv ? rv[i] : 1;
      if (rvk < 0.02) continue;
      let L = ring.line;
      const LX = this.rlx || (this.rlx = new Float32Array(121)), LY = this.rly || (this.rly = new Float32Array(121)), LN = this.rln || (this.rln = new Float32Array(121));
      if (ring.m0 && ring.m0.line) {
        const A = ring.m0.line, B = L, ME = this.morphE, ML = this.rlm || (this.rlm = new Float32Array(363));
        for (let j = 0; j < 363; j++) ML[j] = A[j] + (B[j] - A[j]) * ME;
        L = ML;
      }
      const ox = ring.sys ? ring.sys.cx : 0, oy = ring.sys ? ring.sys.cy : 0, oz = ring.sys ? ring.sys.cz : 0;
      const kEcc = !ring.sys ? Math.max(0, Math.min(0.65, (+settingOf(S, 'keplerEcc') || 0) / 100)) : 0;
      if (kEcc > 0.005) {
        const rr = ring.m0 ? ring.rr : ring.radius, bR = rr * Math.sqrt(1 - kEcc * kEcc);
        const peri0 = ring.peri !== undefined ? ring.peri : (ring.peri = (i * 1.37) % TAU);
        const peri = settingOf(S, 'apsidalPrecession') ? peri0 + (0.00018 * tm) / Math.max(0.28, (rr / 140) * (1 - kEcc * kEcc)) : peri0;
        const cp_ = Math.cos(peri), sp_ = Math.sin(peri);
        for (let a = 0; a <= 120; a++) {
          const th = (a / 120) * TAU, ex = rr * (Math.cos(th) - kEcc), ez = bR * Math.sin(th);
          const x0 = ex * cp_ - ez * sp_, z0 = ex * sp_ + ez * cp_, z1 = z0 * ring.ci;
          const p = pj(x0 * ring.ca + z1 * ring.sa, -z0 * ring.si, -x0 * ring.sa + z1 * ring.ca);
          LX[a] = p.x; LY[a] = p.y; LN[a] = p.near;
        }
      } else {
        for (let a = 0; a <= 120; a++) { const p = pj(L[3 * a] + ox, L[3 * a + 1] + oy, L[3 * a + 2] + oz); LX[a] = p.x; LY[a] = p.y; LN[a] = p.near; }
      }
      if (!ring.fresh) {
        const RB = this.ringBuf[i] || (this.ringBuf[i] = new Float32Array(242));
        for (let a = 0; a <= 120; a++) { RB[2 * a] = LX[a]; RB[2 * a + 1] = LY[a]; }
        this.ringXY[i] = RB;
      }
      const ob = settingOf(S, 'orbitBright') / 100;
      const base = (foc === null ? 0.08 : foc === i ? Math.min(0.65, 0.08 * 3.8 + 0.14) : 0.08 * 0.45) * rvk * (TH.ink ? PAPER.orbit : 1) * (foc === i ? 1 : ob);
      if (base > 0.001) {
        ctx.save();
        ctx.globalCompositeOperation = TH.ink ? 'source-over' : 'lighter';
        const rRandCol = !!settingOf(S, 'ringRandomColor'), rColSeed = S.ringColorSeed || 1;
        const rpKey = settingOf(S, 'ringPreset'), RP = RING_PRESETS[rpKey] || null;
        const ocKey = settingOf(S, 'orbitColor');
        const ocMap = { white: '#ffffff', theme: TH.acc || C.text, sand: C.sand, cyan: '#7be3ff', rose: '#f58ca8', gold: '#ffd470', violet: '#b07cff', emerald: '#6ee7b7', crimson: '#ff6b8a', amber: '#ffb347', magenta: '#ff5cd6', teal: '#5eead4', lavender: '#d4bfff', sakura: '#ffb7d5', silver: '#dce2ec', copper: '#e69b73', neoncyan: '#00f5ff', custom: settingOf(S, 'orbitColorCustom') };
        const oc = rRandCol ? hslHex(hash(`rc:${rColSeed}:${i}:h`) * 360, 0.72 + 0.22 * hash(`rc:${rColSeed}:${i}:s`), 0.64 + 0.14 * hash(`rc:${rColSeed}:${i}:l`)) : RP ? (ring.ringCol || RP[i % RP.length]) : ocKey === 'planet' ? (ring.planetCol || C.text) : (ocKey === 'theme' && ring.tone) ? ring.tone : (ocMap[ocKey] || '#ffffff');
        ctx.strokeStyle = TH.ink ? C.text : oc;
        ctx.lineWidth = thin(1);
        ctx.globalAlpha = Math.min(1, base * thinA(1));
        ctx.beginPath();
        ctx.moveTo(LX[0], LY[0]);
        for (let a = 1; a <= 120; a++) ctx.lineTo(LX[a], LY[a]);
        ctx.stroke();
        ctx.restore();
      }
      if (ring.fresh || (ring.count || 0) < 3) continue;
      const rk = foc === i ? 1 : rnk;
      if (rk <= 0.002) continue;
      if (this.look || this.fr) continue;
      const rr = ring.m0 ? ring.rr : ring.radius;
      const th = i * 2.39 + 0.6 - ring.w * tm + (ring.ph || 0), lx0 = Math.cos(th) * rr, lz0 = Math.sin(th) * rr, lz1 = lz0 * ring.ci;
      const p = pj(lx0 * ring.ca + lz1 * ring.sa + ox, -lz0 * ring.si + oy, -lx0 * ring.sa + lz1 * ring.ca + oz);
      const label = ring.sub ? ring.subName.toUpperCase() : `${String(i).padStart(2, '0')} ${ring.name.toUpperCase()}`, sp0 = this.labelSprite(label, C.muted), lw = sp0.width / sp0.dpr - 4;
      const lx = Math.max(8, Math.min(p.x + 6, W - lw - 10)), ly = p.y - 6;
      const over = this.mouse.x >= lx - 4 && this.mouse.x <= lx + lw + 4 && this.mouse.y >= ly - 14 && this.mouse.y <= ly + 4;
      const depth = 0.45 + 0.55 * p.near;
      let al = foc === i ? 0.95 : (foc === null ? 0.5 : 0.25) * depth;
      if (foc !== i) al += (0.92 - al) * (over ? 1 : prox(lx + lw / 2, ly - 4, 200, 40));
      al *= rvk * rk;
      const sp = foc === i ? this.labelSprite(label, C.sand) : over ? this.labelSprite(label, C.text) : sp0;
      ctx.globalAlpha = al; ctx.drawImage(sp, lx - 1, ly - sp.base, sp.width / sp.dpr, sp.height / sp.dpr); ctx.globalAlpha = 1;
      if (rk > 0.5) this.labelHits.push({ i, x: lx, y: ly - 10, w: lw, h: 13 });
    }
    const R = this.rmax || 400;
    const grNow = Math.max(GLOBE_R * (this.gk || 1), 18);
    if (settingOf(S, 'darkMatterHalo')) this.drawDarkMatterHalo(t, W, H, TH, pj);
    if (settingOf(S, 'gravityWell')) this.drawGravityWell(t, W, H, TH, pj);
    if (settingOf(S, 'gravWaves')) this.drawGravWaves(t, W, H, TH, pj);
    if (settingOf(S, 'clusterNebula')) this.drawClusterNebulas(tm, W, H, TH, pj);
    this.drawBelts(this.beltT, W, H);
    if (settingOf(S, 'rocheTidal')) this.drawRocheTidal(t, W, H, grNow, TH, pj);
    if (settingOf(S, 'magnetosphere')) this.drawMagnetosphere(t, W, H, grNow, TH, pj);
    if (settingOf(S, 'hawkingRays')) this.drawHawkingAndRays(t, W, H, grNow, TH, pj);
    if (this.starSystems && this.starSystems.length) this.drawStarSystems(t, W, H, TH, Cy, Sy, Cp, Sp, pj);
    // rim disabled for galaxy background
    if (this.rippleQ.length && t - this.lastRipple > this.rippleGap) { const s = this.rippleQ.shift(); this.ripples.push({ t0: t, s, dur: 3000 * (0.8 + 0.25 * s) }); this.lastRipple = t; }
    this.ripples = this.ripples.filter((r) => t - r.t0 < r.dur);
    const zMin = this.zoomMin || 1, sMin = (this.k || 1) * zMin, fz = zMin < 1 ? Math.pow(zMin, this.pWe || 0) : 1;
    const pW = Math.max((this.pBase || 0) * (this.pWa || 1) * fz / (this.k || 1), (this.pRmin || 0) / sMin);
    const GR = Math.max(GLOBE_R * (this.gk || 1), Math.max(1.2, (this.gsv || 2) * 0.55) * pW);
    this.gR = GR;
    for (const rp of this.ripples) {
      const age = (t - rp.t0) / rp.dur, rr = GR * (1.08 + 2.6 * (0.55 + 0.45 * rp.s) * age);
      ctx.strokeStyle = rgba(globeColor, 0.22 * (0.4 + 0.6 * rp.s) * Math.pow(1 - age, 1.6) * thinA(1)); ctx.lineWidth = thin(1); ctx.beginPath();
      for (let a = 0; a <= 64; a++) { const th = (a / 64) * TAU, p = this.project({ x: Math.cos(th) * rr, y: 0, z: Math.sin(th) * rr }); if (a) ctx.lineTo(p.x, p.y); else ctx.moveTo(p.x, p.y); }
      ctx.stroke();
    }
    let hoverMoon = null, md = 11;
    const moonP = this.moons.map((m) => {
      const th = m.a0 + m.w * tm, p = this.project(rotY(rotX({ x: Math.cos(th) * m.r * R, y: 0, z: Math.sin(th) * m.r * R }, m.incl), m.asc), m);
      m.sx = p.x; m.sy = p.y;
      const d = Math.hypot(p.x - this.mouse.x, p.y - this.mouse.y); if (d < md && !hideMoons) { md = d; hoverMoon = m; }
      return { m, p };
    });
    if (hoverMoon || this.hoverStar) hover = null;
    this.hover = hover; this.hoverMoon = hoverMoon;
    const hp = hover && !this.editing && !this.tour && hover.path !== this.shown && hover.path !== this.hub ? hover.path : null;
    const zooming = this.zoomTo !== null || performance.now() - (this.zoomEnd || 0) < 250;
    if (hp !== this.preWant || zooming) { this.preWant = hp; this.preAt = performance.now(); }
    else if (hp && (!this.pre || this.pre.path !== hp) && performance.now() - this.preAt > 120) this.prerender(hp);
    const inFocus = (n) => foc === null || n.ring === foc;
    const shown = (this.shown && this.byPath.get(this.shown)) || null, hubNode = this.hubNode;
    if (shown && this.keepIn === this.shown && !this.fly && !this.fr && !this.tour && !this.intro && shown.v >= 0.02 && !this.canvas.classList.contains('dragging')) {
      const B = this.box, bx = !narrow && B.classList.contains('open') ? B.offsetLeft + B.offsetWidth + 16 : 8;
      const ccx = this.cx, ccy = this.cy, dx = shown.px - ccx, dy = shown.py - ccy;
      let f = 1;
      const edge = (e, c, d) => { const g = e - c; if (d * g > 0 && Math.abs(d) > Math.abs(g)) f = Math.min(f, g / d); };
      if (bx < ccx - 20) edge(bx, ccx, dx);
      edge(W - 48, ccx, dx); edge(62, ccy, dy); edge(H - 56, ccy, dy);
      if (f < 0.995) { const z = Math.max(this.zoomMin || ZOOM_MIN, this.zoom * Math.max(0.5, f * 0.97)); if (this.zoomTo === null || z < this.zoomTo) this.zoomTo = z; }
    }
    if (hover && !hover.pl) { hover.pl = true; this.plist.push(hover); }
    if (hover && settingOf(S, 'hoverFocus') && hover.adj) {
      for (const b of hover.adj) if (!b.pl && b !== hubNode && b.v >= 0.02) { b.pl = true; this.plist.push(b); }
    }
    if (shown && !shown.pl && shown !== hubNode && shown.v >= 0.02) { shown.pl = true; this.plist.push(shown); }
    if (this.byPath !== this.workBy && this.nodes.length) { this.workBy = this.byPath; this.workDue = true; }
    if (this.workDue && this.nodes.length && !this.boot) { this.workDue = false; this.syncLoops(); this.syncDues().catch((e) => this.fail('the due dates', e)); }
    if (this.loopFront) for (const fp of this.loopFront) { const n = this.byPath.get(fp); if (n && !n.pl && n !== hubNode && n.v >= 0.02) { n.pl = true; this.plist.push(n); } }
    const bare = !this.shown && !this.intro && !this.boot && !this.tour && !this.lapse && !this.look && this.focus === null;
    this.loopsShow(!!(bare && this.loopFront && this.loopFront.length && !this.loopHold));
    this.duesShow(!!(bare && this.dueList && this.dueList.length));
    if (this.duesOn && t - (this.duesT || 0) > 30000) { this.duesT = t; this.paintDues(); }
    const EB = this.eb && this.eb.length === 6 ? this.eb : (this.eb = Array.from({ length: 6 }, () => []));
    const FH = this.fh || (this.fh = []), FS = this.fs || (this.fs = []);
    FH.length = 0; FS.length = 0;
    const lkFrac = Math.max(0, Math.min(1, this.sv('links') / 100));
    const LINES = lkFrac > 0 ? Math.pow(lkFrac, 1.35) : 0, LBU = lkFrac > 0 ? Math.pow(lkFrac, 1.25) * 2.2 : 0;
    const lcKey = settingOf(S, 'linkColor');
    const lcMap = { theme: TH.acc || C.text, white: '#ffffff', sand: C.sand, cyan: '#7be3ff', rose: '#f58ca8', gold: '#ffd470', violet: '#b07cff', emerald: '#6ee7b7', crimson: '#ff6b8a', amber: '#ffb347', magenta: '#ff5cd6', teal: '#5eead4', lavender: '#d4bfff', sakura: '#ffb7d5', silver: '#dce2ec', copper: '#e69b73', neoncyan: '#00f5ff', custom: settingOf(S, 'linkColorCustom') };
    const lc = lcMap[lcKey] || C.text;
    const flc = lcKey === 'theme' ? (TH.acc || C.sand) : lc;
    for (const L of EB) L.length = 0;
    const off = (a, b) => (a.px < 0 && b.px < 0) || (a.py < 0 && b.py < 0) || (a.px > W && b.px > W) || (a.py > H && b.py > H);
    const fade = (L, a, b) => { if (!off(a, b)) L.push(a.px, a.py, b.px, b.py); };
    if (!big) {
      for (const e of this.edges) {
        const a = e[0], b = e[1];
        if (lp && (a.v < 0.03 || b.v < 0.03)) continue;
        const lit = hover && (a === hover || b === hover);
        const sel = !lit && shown && shown !== hubNode && (a === shown || b === shown);
        if (lit) { if (a === hover) fade(FH, a, b); else fade(FH, b, a); continue; }
        if (sel) { if (a === shown) fade(FS, a, b); else fade(FS, b, a); continue; }
        if (a === hubNode || b === hubNode || LINES <= 0 || off(a, b)) continue;
        let alpha = 0.018 + 0.045 * ((a.pn + b.pn) / 2);
        if (lp) alpha *= Math.min(a.v, b.v);
        if (q && !(a.m || b.m)) alpha *= 0.25;
        if (!inFocus(a) && !inFocus(b)) alpha *= 0.2;
        EB[Math.max(0, Math.min(5, Math.round(alpha / 0.0125)))].push(a.px, a.py, b.px, b.py);
      }
    } else {
      if (hover) for (const b of hover.adj) if (!lp || b.v >= 0.03) fade(FH, hover, b);
      if (shown && shown !== hubNode) for (const b of shown.adj) if (b !== hover && (!lp || b.v >= 0.03)) fade(FS, shown, b);
      const S = this.sec, BU = this.bundles;
      if (S && BU && BU.length && !lp && LINES > 0) {
        const g0 = pj(0, 0, 0), gx = g0.x, gy = g0.y, SX = S.px, SY = S.py;
        for (let s = 0; s < S.n; s++) {
          if (!S.c[s]) continue;
          const ri = (s / 12) | 0, ring = rings[ri]; if (!ring) continue;
          const lx = S.x[s], ly = S.y[s], lz = S.z[s], c = RC[ri], sn = RS[ri], x0 = lx * c - lz * sn, z0 = lx * sn + lz * c;
          const y1 = ly * ring.ci - z0 * ring.si, z1 = ly * ring.si + z0 * ring.ci;
          const sx0 = ring.sys ? ring.sys.cx : 0, sy0 = ring.sys ? ring.sys.cy : 0, sz0 = ring.sys ? ring.sys.cz : 0;
          const p = pj(x0 * ring.ca + z1 * ring.sa + sx0, y1 + sy0, -x0 * ring.sa + z1 * ring.ca + sz0);
          SX[s] = p.x; SY[s] = p.y;
        }
        const dimQ = (q ? 0.4 : 1) * LBU;
        for (let key = 0; key < 8; key++) {
          const band = key >> 1, dim = key & 1;
          let any = false;
          for (const u of BU) {
            if (u.band !== band) continue;
            const off = foc !== null && ((u.a / 12) | 0) !== foc && ((u.b / 12) | 0) !== foc;
            if ((off ? 1 : 0) !== dim) continue;
            if (!any) { any = true; ctx.strokeStyle = lc; ctx.lineWidth = thin(0.6 + 0.45 * band); ctx.globalAlpha = Math.min(1, (0.04 + 0.06 * band) * dimQ * (dim ? 0.25 : 1) * thinA(0.6 + 0.45 * band)); ctx.beginPath(); }
            const ax = SX[u.a], ay = SY[u.a], bx = SX[u.b], by = SY[u.b], mx = (ax + bx) / 2, my = (ay + by) / 2;
            ctx.moveTo(ax, ay); ctx.quadraticCurveTo(mx + (gx - mx) * 0.45, my + (gy - my) * 0.45, bx, by);
          }
          if (any) ctx.stroke();
        }
        ctx.globalAlpha = 1;
      }
    }
    const gC = pj(0, 0, 0), gCx = gC.x, gCy = gC.y;
    const curveK = settingOf(S, 'curvedLinks') ? (settingOf(S, 'linkCurve') / 100) * 0.48 : 0;
    const strokeN = (L, col, alpha, wdt) => {
      if (!L.length) return;
      ctx.strokeStyle = col; ctx.globalAlpha = Math.min(1, alpha * thinA(wdt)); ctx.lineWidth = thin(wdt); ctx.beginPath();
      if (curveK > 0.005) {
        for (let i = 0; i < L.length; i += 4) {
          const ax = L[i], ay = L[i + 1], bx = L[i + 2], by = L[i + 3], mx = (ax + bx) * 0.5, my = (ay + by) * 0.5;
          ctx.moveTo(ax, ay); ctx.quadraticCurveTo(mx + (gCx - mx) * curveK, my + (gCy - my) * curveK, bx, by);
        }
      } else {
        for (let i = 0; i < L.length; i += 4) { ctx.moveTo(L[i], L[i + 1]); ctx.lineTo(L[i + 2], L[i + 3]); }
      }
      ctx.stroke();
    };
    const fadeN = (L, alpha, wdt) => {
      if (!L.length) return;
      ctx.lineWidth = thin(wdt); ctx.globalAlpha = Math.min(1, alpha * thinA(wdt));
      if (L.length > 4 * FADE_MAX) { strokeN(L, flc, alpha * 0.5, wdt); return; }
      if (this.fadeK !== flc) { this.fadeK = flc; this.fadeStops = FADE_STOPS.map(([at, k]) => [at, rgba(flc, k)]); }
      const st = this.fadeStops;
      for (let i = 0; i < L.length; i += 4) {
        const ax = L[i], ay = L[i + 1], bx = L[i + 2], by = L[i + 3];
        const g = ctx.createLinearGradient(ax, ay, bx, by);
        for (const s of st) g.addColorStop(s[0], s[1]);
        ctx.strokeStyle = g; ctx.beginPath(); ctx.moveTo(ax, ay);
        if (curveK > 0.005) {
          const mx = (ax + bx) * 0.5, my = (ay + by) * 0.5;
          ctx.quadraticCurveTo(mx + (gCx - mx) * curveK, my + (gCy - my) * curveK, bx, by);
        } else ctx.lineTo(bx, by);
        ctx.stroke();
      }
    };
    const hfDim = hover && settingOf(S, 'hoverFocus') && !this.look && !this.tour ? 0.25 : 1;
    if (LINES > 0) for (let i = 0; i < 6; i++) strokeN(EB[i], lc, LINES * (0.28 + 0.144 * i) * hfDim, 0.75);
    ctx.lineCap = 'round';
    fadeN(FS, (big ? 0.22 : 0.16) + 0.35 * lkFrac, 0.95); fadeN(FH, 0.62 + 0.32 * lkFrac, 1.15);
    if (settingOf(S, 'linkPulses')) this.drawLinkPulses(t, W, H, FH, FS, LINES, lc, flc, TH, gCx, gCy, curveK);
    ctx.lineCap = 'butt'; ctx.globalAlpha = 1;
    const strokeAll = (list, col, alpha, wdt) => {
      if (!list.length) return;
      ctx.strokeStyle = col; ctx.globalAlpha = Math.min(1, alpha * thinA(wdt)); ctx.lineWidth = thin(wdt); ctx.beginPath();
      for (let i = 0; i < list.length; i += 2) { ctx.moveTo(list[i].x, list[i].y); ctx.lineTo(list[i + 1].x, list[i + 1].y); }
      ctx.stroke();
    };
    const gp = this.project({ x: 0, y: 0, z: 0 });
    this.globePx = GR * gp.s;
    { const ge = this.gEnd; ge.px = gp.x; ge.py = gp.y; ge.r = GR * gp.s; ge.capY = G.caption ? 69 : 53; }
    const glitch = null;
    ctx.globalAlpha = 1;
    this.updateNova();
    // black hole center
    ctx.textAlign = 'center';
    if (settingOf(S, 'showVaultName')) {
      const nm = this.scopeName(this.scope).toUpperCase(), ny = gp.y + GR * gp.s + 22, gA = ctx.globalAlpha;
      if (this.fr) ctx.globalAlpha = gA * (1 - this.fr.w);
      ctx.font = `11px ${this.mono()}`; ctx.fillStyle = rgba(C.text, 0.55);
      ctx.fillText(nm, gp.x, ny);
      ctx.font = `9.5px ${this.mono()}`; ctx.fillStyle = rgba(C.faint, 0.6);
      ctx.fillText(`${this.nodes.length} NOTES · ${this.orbits === undefined ? this.rings.length - 1 : this.orbits} ORBITS`, gp.x, gp.y + GR * gp.s + 37);
      ctx.globalAlpha = gA;
    }
    if (G.caption) {
      const cc = G.captionColor || C.salmon, gl = G.captionGlow === undefined ? 0.3 : G.captionGlow, br = 0.5 + 0.5 * Math.sin(t / 900);
      const txt = glitch ? this.scramble(String(G.caption).toUpperCase(), glitch.seed) : String(G.caption).toUpperCase(), cy = gp.y + GR * gp.s + 53;
      ctx.font = `10px ${this.mono()}`;
      if (gl > 0) {
        ctx.save(); ctx.shadowColor = rgba(cc, Math.min(1, gl * (0.65 + 0.35 * br))); ctx.shadowBlur = 5 + 11 * gl * (0.5 + 0.5 * br);
        ctx.fillStyle = rgba(cc, 0.6); ctx.fillText(txt, gp.x, cy);
        if (gl > 0.6) ctx.fillText(txt, gp.x, cy);
        ctx.restore();
      }
      ctx.fillStyle = rgba(cc, 0.75 + 0.2 * br); ctx.fillText(txt, gp.x, cy);
    }
    ctx.textAlign = 'left';
    const onGlobe = this.mouse.x >= 0 && Math.hypot(this.mouse.x - gp.x, this.mouse.y - gp.y) < GR * gp.s;
    const now = Date.now(), cl = (x) => (x < 0 ? 0 : x > 1 ? 1 : x);
    if (big) this.drawSpecks(W, H, q ? 1 : 0, foc === null ? -2 : foc);
    if (settingOf(S, 'cometTails')) this.drawCometTails(tm, now, W, H, TH, pj);
    this.drawPlanets(t, now, foc, hover, shown, hideMoons, moonP, prox);
    if (settingOf(S, 'pulsarBeams')) this.drawPulsarBeams(t, W, H, TH);
    if (settingOf(S, 'constellationMode')) this.drawConstellationOverlay(t, W, H, hover, shown, foc, TH, gCx, gCy, curveK, pj);
    if (this.tracedPath || this.pathAnchor) this.drawTracedPath(t, W, H, TH, gCx, gCy, curveK);
    if (settingOf(S, 'lensFlare')) this.drawAnamorphicFlare(t, W, H, gp, GR, TH);
    if (settingOf(S, 'fgDust')) this.drawForegroundDust(t, W, H, TH);
    if (lp) {
      const have = this.nodes.reduce((s, n) => s + (n.path !== this.hub && n.v >= 0.999 ? 1 : 0), 0);
      ctx.textAlign = 'center';
      ctx.fillStyle = rgba(C.text, 0.85); ctx.font = `13px ${this.mono()}`;
      ctx.fillText(`${new Date(cut).toLocaleDateString('en-CA')} · ${have} NOTES`, W / 2, H - 92);
      ctx.fillStyle = rgba(C.faint, 0.9); ctx.font = `9px ${this.mono()}`;
      ctx.fillText('T OR ESC · STOP', W / 2, H - 76);
      ctx.textAlign = 'left';
    }
    const enow = performance.now();
    this.drawActivity(enow);
    this.drawBlasts(enow);
    this.drawClickRipples(enow, TH);
    if (settingOf(S, 'hrDiagram')) this.drawHRDiagram(W, H, hover, shown, TH);
    if (this.press && !this.press.done) {
      const held = enow - this.press.t0, prog = Math.min(1, (held - 250) / 850);
      if (prog > 0) {
        ctx.strokeStyle = rgba(C.sand, 0.65 * prog); ctx.lineWidth = 1.2; ctx.beginPath(); ctx.arc(this.press.x, this.press.y, 4 + 10 * prog, -Math.PI / 2, -Math.PI / 2 + TAU * prog); ctx.stroke();
        ctx.fillStyle = rgba('#fffaf0', 0.5 * prog); ctx.beginPath(); ctx.arc(this.press.x, this.press.y, 1.2, 0, TAU); ctx.fill();
      }
      if (held >= 1100) { this.press.done = true; this.placeStar(this.press.x, this.press.y); }
    }
    if (hover !== this.dwellOn) { this.dwellOn = hover; this.dwellT = enow; }
    const tip = (x, y, title, line, text) => {
      const key = `${title}\n${line}\n${text || ''}`;
      this.tip.classList.add('show');
      if (this.tipKey !== key) {
        this.tipKey = key; this.tip.textContent = '';
        this.tip.appendChild(document.createElement('b')).textContent = title;
        this.tip.appendChild(document.createElement('div')).textContent = line;
        if (text) { const d = this.tip.appendChild(document.createElement('div')); d.className = 'rn-tip-text'; d.textContent = text; }
        this.tipH = this.tip.offsetHeight;
      }
      this.tip.style.left = `${Math.min(W - 260, x + 14)}px`; this.tip.style.top = `${Math.max(48, Math.min(y - 14, H - (this.tipH || 0) - 8))}px`;
    };
    if (hoverMoon) {
      const m = hoverMoon;
      tip(m.sx, m.sy, m.name, `${m.tip || 'A MOON'}${m.copy ? ' · CLICK TO COPY' : ''}`);
    } else if (hover) {
      const folder = hover.path.includes('/') ? hover.path.slice(0, hover.path.lastIndexOf('/')) : 'vault';
      const f = hover.file, card = f && enow - this.dwellT > 1000 && this.shown !== hover.path ? this.firstLine(f) : null;
      const pathHint = this.pathAnchor ? ' · SHIFT+CLICK END PATH' : ' · SHIFT+CLICK TRACE PATH';
      const hlM = settingOf(S, 'highlightMode');
      let sciTag = '';
      if (hlM === 'spectral') {
        const g = hover.gdeg || 0;
        sciTag = g >= 20 ? ' · CLASS O (35,000K)' : g >= 12 ? ' · CLASS B (18,000K)' : g >= 7 ? ' · CLASS A (9,000K)' : g >= 4 ? ' · CLASS F (6,800K)' : g >= 2 ? ' · CLASS G (5,800K)' : g === 1 ? ' · CLASS K (4,500K)' : ' · CLASS M (3,100K)';
      } else if (hlM === 'doppler') {
        const vr = hover.vr || 0;
        sciTag = vr < -0.06 ? ' · BLUESHIFT' : vr > 0.06 ? ' · REDSHIFT' : ' · TRANSVERSE';
      }
      tip(hover.px, hover.py, hover.name, `${folder.toUpperCase()} · ${hover.gdeg} LINKS${sciTag}${f ? ' · EDITED ' + ago(f.stat.mtime) : ''}${pathHint}`, card);
    } else if (this.overHole) {
      const n = this.graveyard.length;
      tip(this.mouse.x, this.mouse.y, 'THE BLACK HOLE', `OUT IN THE DARK · ${n} SWALLOWED · CLICK FOR THE GRAVEYARD`);
    } else if (onGlobe) {
      const sc = this.scope, what = sc.kind === 'root' ? 'THE WHOLE VAULT' : sc.kind === 'folder' ? 'A FOLDER' : sc.kind === 'tag' ? 'A TAG' : 'A CLUSTER';
      tip(this.mouse.x, this.mouse.y, this.scopeName(sc), `${what} · ${this.nodes.length} NOTES${this.hub ? ' · CLICK TO READ ' + baseName(this.hub).toUpperCase() : ''}${sc.kind === 'root' ? '' : ' · ESC · BACK'}`);
    } else this.tip.classList.remove('show');
    const vlook = `${S.theme}|${dk}|`, vkey = `${vlook}${W}|${H}`;
    if (!this.vig || (this.vig.key !== vkey && (!this.vig.key.startsWith(vlook) || this.steady()))) this.vigStep(W, H, TH, dk, vkey);
    const VG = this.vig;
    if (VG) {
      const vs = VG.from ? smooth01((this.wnow - VG.at) / SET_XF) : 1;
      if (vs >= 1) VG.from = null;
      const lay = (V, m) => {
        const vf = (V.dk === undefined ? 1 : Math.max(0, Math.min(2, (0.5 + dkE / 100) / (0.5 + V.dk / 100)))) * m;
        if (!(vf > 0.002)) return;
        if (V.screen) ctx.globalCompositeOperation = 'screen';
        ctx.globalAlpha = Math.min(1, vf); ctx.drawImage(V.c, 0, 0, W, H);
        if (vf > 1.002) { ctx.globalAlpha = vf - 1; ctx.drawImage(V.c, 0, 0, W, H); }
        ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over';
      };
      if (VG.from) lay(VG.from, 1 - vs);
      lay(VG, vs);
    }
    if (black > 0) { const V = TH.vig; ctx.fillStyle = `rgba(${V[0]}, ${V[1]}, ${V[2]}, ${black.toFixed(3)})`; ctx.fillRect(0, 0, W, H); }
    this.xfTick();
    this.lastInk = !!TH.ink;
    if (!this.lastClock || t - this.lastClock > 1000) { this.lastClock = t; this.clock.textContent = `● LIVE  ${new Date().toLocaleTimeString('en-GB')}`; }
  }
  newLiving(now, initial) {
    const S = this.sky, TW = S ? S.width : 3000, TH = S ? S.height : 1500;
    let x = 0, y = 0;
    for (let i = 0; i < 6; i++) { x = Math.random() * TW; y = Math.random() * TH; if (!this.hole || Math.random() < this.hole(x, y)) break; }
    const fin = 60000 + Math.random() * 60000, life = 180000 + Math.random() * 420000, fout = 60000 + Math.random() * 60000;
    return { x, y, a: 0.25 + Math.random() * 0.45, big: Math.random() > 0.9, fin, life, fout, t0: initial ? now - Math.random() * (fin + life + fout) : now };
  }
  loadStars() { try { const v = JSON.parse(window.localStorage.getItem(`${KEY}-stars:${this.app.vault.getName()}`)); this.userStars = Array.isArray(v) ? v.filter((s) => Date.now() - s.born < 86400000) : []; } catch { this.userStars = []; } }
  saveStars() { try { window.localStorage.setItem(`${KEY}-stars:${this.app.vault.getName()}`, JSON.stringify(this.userStars.filter((s) => !s.demo).map(({ u, v, born }) => ({ u, v, born })))); } catch {   } }
  demo() {
    if (this.demoT) this.demoT.forEach(clearTimeout);
    const W = this.W, H = this.H, say = (s) => this.toast(`demo · ${s}`);
    const step = (ms, fn) => this.demoT.push(setTimeout(() => { try { fn(); } catch (e) { this.note(`demo: ${e.message}`); } }, ms));
    const nova = (fx, fy, kind, scale) => { const n = this.newNova(W * fx, H * fy, true); n.kind = kind; n.scale = scale; this.novas.push(n); };
    this.demoT = [];
    [['crab', 'a Crab, its pulsar in the middle', 0.36, 0.3, 0.9], ['kepler', 'a Kepler shell', 0.64, 0.7, 0.7], ['veil', 'a Veil, very old, faint and far', 0.7, 0.3, 0.6],
      ['blaze', 'a Blaze', 0.56, 0.32, 1.2]]
      .forEach(([kind, text, fx, fy, sc], i) => step(i * 40000, () => { say(`${i + 1} of 4 · ${text}`); nova(fx, fy, kind, sc); }));
    step(9500, () => say('the shockwave: the system shudders as it passes, then eases back over half a minute'));
    step(160000, () => { say('a twin: once in a long while a partner goes off seconds later, near the first, in its colours'); nova(0.36, 0.36, 'kepler', 0.7); });
    step(163000, () => { const a = this.novas[this.novas.length - 1], n = this.newNova(W * 0.6, H * 0.6, true, { n: a, x: W * 0.36, y: H * 0.36 }); this.novas.push(n); });
    step(205000, () => { say('the spike supernova on the globe'); this.demoNovaUntil = performance.now() + 8000; });
    step(232000, () => { say('the ending, sped up: each breaks up and drifts apart (8 minutes for real)'); const end = Date.now() + 2000; for (const n of this.novas) if (n.demo) { n.endAt = end; n.endMs = 30000; } });
    step(266000, () => { say('done'); this.novas = this.novas.filter((n) => !n.demo); });
  }
  demoRockets() {
    if (this.demoT) this.demoT.forEach(clearTimeout);
    this.demoT = []; this.endIntro();
    const say = (s) => this.toast(`demo · ${s}`);
    const step = (ms, fn) => this.demoT.push(setTimeout(() => { try { fn(); } catch (e) { this.note(`demo: ${e.message}`); } }, ms));
    const pick = () => {
      const W = this.W, H = this.H, pool = this.nodes.filter((a) => a.path && a.v !== 0 && a.px >= 0 && a.py >= 0 && a.px <= W && a.py <= H);
      return pool.length ? pool[Math.floor(Math.random() * pool.length)] : null;
    };
    say('rockets 1 of 4 · a work session, sped up: a few edits first');
    step(9000, () => say('rockets 2 of 4 · getting busy'));
    step(21000, () => say('rockets 3 of 4 · full work: as many as the map sends'));
    step(41800, () => say('rockets 4 of 4 · quiet again: the wave of light goes out'));
    for (let t = 1000; t < 40000;) {
      step(t, () => { const n = pick(); if (n) this.activity('modify', n.path); });
      t += (1000 / (t < 9000 ? 0.7 : t < 21000 ? 1.8 : 3.2)) * (0.55 + 0.9 * Math.random());
    }
  }
  placeStar(sx, sy) {
    const F = this.sky; if (!F) return;
    const u = ((((sx - this.skyOx) % F.width) + F.width) % F.width) / F.width, v = (sy - this.skyOy) / F.height;
    this.userStars.push({ u, v, born: Date.now() });
    this.saveStars();
    this.toast('a new star · it shines until the plugin is turned off');
  }
  drawSkyEggs(ox, oy) {
    const ctx = this.ctx, F = this.sky, TW = F.width, TH = F.height, W = this.W, H = this.H, now = Date.now(), pnow = performance.now();
    const at = (x, y) => { let sx = x + ox; if (sx < -60) sx += TW; return sx > W + 60 ? null : { x: sx, y: y + oy }; };
    this.frameNo++;
    const LS = this.lsk || (this.lsk = Array.from({ length: 64 }, () => []));
    for (const L of LS) L.length = 0;
    for (let i = 0; i < this.living.length; i++) {
      const s = this.living[i], age = now - s.t0;
      if (age >= s.fin + s.life + s.fout) { this.living[i] = this.newLiving(now, false); continue; }
      for (const h of this.holes) {
        if (!h.core) continue;
        let dx = h.sx - s.x; dx -= Math.round(dx / TW) * TW; const dy = h.sy - s.y, d = Math.hypot(dx, dy);
        if (d < h.rs * 1.2) { this.living[i] = this.newLiving(now, false); break; }
        if (d < 7 * h.te) { const f = Math.min(0.04, 0.0025 * (h.te / d) ** 1.5); s.x += dx * f; s.y += dy * f; }
      }
      if (this.living[i] !== s) continue;
      const f = age < s.fin ? age / s.fin : age < s.fin + s.life ? 1 : 1 - (age - s.fin - s.life) / s.fout, p = at(s.x, s.y);
      if (!p) continue;
      if (s.a * f > 0.004) LS[stepOf(s.a * f)].push(p.x, p.y, s.big ? 2 : 1.2);
    }
    fillSteps(ctx, LS, C.text);
    ctx.globalAlpha = 0.35;
    for (const r of this.remnants) { const p = at(r.u * TW, r.v * TH); if (p) ctx.fillRect(p.x - 0.6, p.y - 0.6, 1.6, 1.6); }
    ctx.globalAlpha = 1;
    this.drawHoles(at);
    const NV = settingOf(this.plugin.settings, 'novas'), nk = NV === 'rare' ? 3 : 1;
    if (!this.nextNova) this.nextNova = pnow + (120000 + Math.random() * 240000) * nk;
    if (NV === 'off') this.nextNova = Math.max(this.nextNova, pnow + 300000);
    else if (pnow > this.nextNova) {
      const x = W * (0.08 + Math.random() * 0.84), y = H * (0.08 + Math.random() * 0.84);
      this.novas.push(this.newNova(x, y, false));
      this.saveNovas();
      this.nextNova = pnow + (480000 + Math.random() * 600000) * nk;
      if (Math.random() < TWIN_P) this.twin = { at: pnow + 1800 + Math.random() * 2400, x, y, of: this.novas[this.novas.length - 1] };
    }
    if (this.twin && pnow > this.twin.at && NV !== 'off') {
      const D = Math.hypot(W, H), T = this.twin, inside = (x, y) => x > W * 0.08 && x < W * 0.92 && y > H * 0.08 && y < H * 0.92;
      let x, y, tries = 0;
      do { const a = Math.random() * TAU, d = D * (0.13 + 0.09 * Math.random()); x = T.x + Math.cos(a) * d; y = T.y + Math.sin(a) * d; } while (!inside(x, y) && ++tries < 30);
      if (!inside(x, y)) { x = W * (0.08 + Math.random() * 0.84); y = H * (0.08 + Math.random() * 0.84); }
      this.twin = null;
      this.novas.push(this.newNova(x, y, false, { n: T.of, x: T.x, y: T.y }));
      this.saveNovas();
    }
    const before = this.novas.length;
    this.novas = this.novas.filter((n) => { if (n.endAt && now - n.endAt >= n.endMs) return false; if (now - n.born < NEBULA_MS) return true; if (!n.demo) this.remnants.push({ u: n.u, v: n.v, end: n.born + NEBULA_MS, seed: n.seed, hues: n.hues, scale: n.scale || 1 }); return false; });
    if (this.novas.length !== before) { this.saveNovas(); this.saveDust(); }
    const nvk = this.tgl('novas', NV !== 'off'), shown = nvk > 0.002 ? this.novas : this.novas.filter((n) => n.demo);
    if (nvk > 0.002) { this.nvA = nvk; this.drawDust(ox, oy, TW, TH, now); }
    for (const n of shown) {
      const p = at(n.u * TW, n.v * TH), age = now - n.born, m = n.demo ? 1 : nvk;
      this.nvA = m; this.drawNebula(p, n, age);
      ctx.globalAlpha = m; this.drawFlare(p, age, n.hue, n); ctx.globalAlpha = 1;
    }
    this.nvA = 1;
    this.waves = [];
    const far = Math.hypot(W, H) + 80;
    for (const n of shown) {
      const r = (now - n.born - WAVE_DELAY) * WAVE_SPEED;
      if (r <= 0 || r > far + SETTLE_MS * WAVE_SPEED) continue;
      let sx = n.u * TW + ox; sx -= Math.round((sx - W / 2) / TW) * TW;
      const p = { x: sx, y: n.v * TH + oy };
      const ph = ((n.seed || 0) % 997) / 997 * TAU;
      const ws = this.novaVar(n).wave, wm = n.demo ? 1 : nvk;
      this.waves.push({ x: p.x, y: p.y, r, amp: WAVE_AMP * ws * wm, far, ph, tab: this.swellTable(ph) });
      if (r > far) continue;
      const k = (1 - r / far) * (0.55 + 0.45 * ws) * wm;
      ctx.strokeStyle = rgba(n.hue, 0.1 * k); ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(p.x, p.y, r, 0, TAU); ctx.stroke();
      ctx.strokeStyle = rgba('#ffffff', 0.05 * k); ctx.lineWidth = 1; ctx.beginPath(); ctx.arc(p.x, p.y, Math.max(0, r - 3), 0, TAU); ctx.stroke();
    }
    this.userStars = this.userStars.filter((s) => now - s.born < 86400000);
    for (const s of this.userStars) {
      const p = at(s.u * TW, s.v * TH); if (!p) continue;
      const age = now - s.born, fade = age > 82800000 ? (86400000 - age) / 3600000 : 1;
      const g = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, 8);
      g.addColorStop(0, rgba(C.sand, 0.4 * fade)); g.addColorStop(1, rgba(C.sand, 0));
      ctx.fillStyle = g; ctx.beginPath(); ctx.arc(p.x, p.y, 8, 0, TAU); ctx.fill();
      ctx.fillStyle = rgba('#fffaf0', 0.95 * fade); ctx.beginPath(); ctx.arc(p.x, p.y, 1.4, 0, TAU); ctx.fill();
      if (age < 3000) { const e = age / 3000; ctx.strokeStyle = rgba(C.sand, 0.7 * (1 - e)); ctx.lineWidth = 1.2; ctx.beginPath(); ctx.arc(p.x, p.y, 4 + 46 * e, 0, TAU); ctx.stroke(); }
    }
    this.drawVisitor();
  }
  holeAt() { const s = this.holeSpot; return s ? { x: s.x, y: s.y } : null; }
  coreHoleAt() {
    const a = this.bandAt, TW = this.sky.width, ax = Math.cos(BAND_TILT), ay = Math.sin(BAND_TILT);
    const x = a.x + ax * this.coreAlong - ay * this.coreAcross, y = a.y + ay * this.coreAlong + ax * this.coreAcross;
    return { x: ((x % TW) + TW) % TW, y };
  }
  lensSprite(...a) { const it = this.lensGen(...a); let r; while (!(r = it.next()).done); return r.value; }
  *lensGen(sx, sy, rs, teK = LENS_TE, reach = LENS_R, back = null) {
    const te = teK * rs, R = Math.ceil(reach * te), S = 2 * R, F = this.sky, TW = F.width, s0 = 1.06 * rs, s1 = 0.8 * rs;
    const comp = document.createElement('canvas'); comp.width = comp.height = S;
    const g = comp.getContext('2d');
    const SS = this.starSrc;
    if (SS && SS.painted && SS.TW === TW) this.paintStars(comp, SS, SS.painted, { x: sx - R, y: sy - R, S, TW });
    else for (const dx of [0, -TW, TW]) g.drawImage(F, -(sx - R) + dx, -(sy - R));
    if (this.bandImg) {
      const ax = Math.cos(BAND_TILT), ay = Math.sin(BAND_TILT), L = this.bandL, bh = this.bandH;
      let best = null;
      for (const k of [-1, 0, 1]) {
        const qx = this.bandAt.x + k * TW, qy = this.bandAt.y, along = (sx - qx) * ax + (sy - qy) * ay, across = -(sx - qx) * ay + (sy - qy) * ax;
        if (!best || Math.abs(across) < Math.abs(best.across)) best = { along, across };
      }
      const s = ((best.along % L) + L) % L;
      g.save(); g.translate(R, R); g.rotate(BAND_TILT);
      for (const j of [-1, 0, 1]) g.drawImage(this.bandImg, -s + j * L, -(bh / 2 + best.across));
      g.restore();
    }
    if (back) for (let k = 0; k < 2; k++) g.drawImage(back.c, R - back.D, R - back.D);
    yield 'rest';
    const src = g.getImageData(0, 0, S, S).data, out = g.createImageData(S, S), px = out.data, te2 = te * te;
    yield;
    for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
      if (x === 0 && y && !(y & 3)) yield;
      const dx = x + 0.5 - R, dy = y + 0.5 - R, r = Math.hypot(dx, dy), i = (y * S + x) * 4;
      if (r > R) continue;
      const wk = r > 0.55 * R ? 1 - smooth01((r - 0.55 * R) / (0.45 * R)) : 1;
      const sh = r < s0 ? smooth01((s0 - r) / (s0 - s1)) : 0;
      if (sh >= 1) { px[i] = 2; px[i + 1] = 2; px[i + 2] = 3; px[i + 3] = 255; continue; }
      const b = r - (te2 / r) * wk, fx = R - 0.5 + (dx / r) * b, fy = R - 0.5 + (dy / r) * b, x0 = Math.floor(fx), y0 = Math.floor(fy);
      if (x0 >= 0 && y0 >= 0 && x0 < S - 1 && y0 < S - 1) {
        const tx = fx - x0, ty = fy - y0, j = (y0 * S + x0) * 4, w00 = (1 - tx) * (1 - ty), w10 = tx * (1 - ty), w01 = (1 - tx) * ty, w11 = tx * ty;
        for (let ch = 0; ch < 4; ch++) px[i + ch] = src[j + ch] * w00 + src[j + 4 + ch] * w10 + src[j + S * 4 + ch] * w01 + src[j + S * 4 + 4 + ch] * w11;
      }
      if (sh > 0) {
        const la = px[i + 3] / 255, A = sh + (1 - sh) * la;
        for (let ch = 0; ch < 3; ch++) px[i + ch] = ((1 - sh) * la * px[i + ch] + sh * (ch === 2 ? 3 : 2)) / A;
        px[i + 3] = 255 * A;
      }
    }
    yield;
    g.putImageData(out, 0, 0);
    return { c: comp, R };
  }
  paintBack(first) {
    const ctx = this.ctx, W = this.W, H = this.H, B = this.back || {}, LB = B.LB, a0 = ctx.globalAlpha;
    ctx.fillStyle = this.theme().bg; ctx.fillRect(0, 0, W, H);
    if (LB) {
      const u = LB.from ? Math.max(0, Math.min(1, (this.wnow - LB.at) / (LB.ms || 300))) : 1, fade = LB.ms ? smooth01(u) : u;
      if (fade < 1) this.drawBake(LB.from, W, H, B.lcx); else if (first) LB.from = null;
      ctx.globalAlpha = a0 * fade; this.drawBake(LB, W, H, B.lcx); ctx.globalAlpha = a0;
    } else if (this.lift) { ctx.fillStyle = this.lift; ctx.fillRect(0, 0, W, H); }
    const G = B.G, P = G && G.p;
    if (G && (G.a > 0.002 || (P && P.a > 0.002))) {
      const op = ctx.globalCompositeOperation; ctx.globalCompositeOperation = 'lighter';
      if (P && P.a > 0.002) { ctx.globalAlpha = a0 * P.a; ctx.drawImage(P.c, P.x, P.y, P.w, P.h); }
      if (G.a > 0.002) { ctx.globalAlpha = a0 * G.a; ctx.drawImage(G.c, G.x, G.y, G.w, G.h); }
      ctx.globalAlpha = a0; ctx.globalCompositeOperation = op;
    }
  }
  paintRim(m = 1) {
    const R = this.glR, ctx = this.ctx;
    if (!R) return;
    const a0 = ctx.globalAlpha, W = this.W, H = this.H;
    for (const Q of R.p ? [R.p, R] : [R]) {
      if (Q.a * m < 0.002) continue;
      ctx.globalAlpha = a0 * Q.a * m; ctx.drawImage(Q.c, Q.x, Q.y, Q.w, Q.h);
      const x1 = Q.x + Q.w, y1 = Q.y + Q.h;
      if (Q.edge > 0 && Q.col && (Q.x > 0 || Q.y > 0 || x1 < W || y1 < H)) {
        ctx.globalAlpha = a0 * Q.a * m * Q.edge; ctx.fillStyle = `rgb(${Q.col[0]},${Q.col[1]},${Q.col[2]})`;
        const t = Math.max(0, Q.y), b = Math.min(H, y1);
        if (Q.y > 0) ctx.fillRect(0, 0, W, Q.y);
        if (y1 < H) ctx.fillRect(0, y1, W, H - y1);
        if (Q.x > 0 && b > t) ctx.fillRect(0, t, Q.x, b - t);
        if (x1 < W && b > t) ctx.fillRect(x1, t, W - x1, b - t);
      }
    }
    ctx.globalAlpha = a0;
  }
  drawHole(sp, p, ha = 1) {
    const ctx = this.ctx, W = this.W, H = this.H, R = sp.R;
    if (p.x < -R || p.y < -R || p.x > W + R || p.y > H + R) return;
    ctx.save(); ctx.globalAlpha = ha; ctx.beginPath(); ctx.arc(p.x, p.y, R, 0, TAU); ctx.clip(); this.paintBack(); this.paintRim(); ctx.restore();
    const Z = Math.max(R, sp.D || 0);
    if (!sp.baked) {
      const cv = (sp.baked = document.createElement('canvas')), g = cv.getContext('2d');
      cv.width = cv.height = 2 * Z;
      if (sp.backF) g.drawImage(sp.backF, Z - sp.D, Z - sp.D);
      g.drawImage(sp.c, Z - R, Z - R);
      if (sp.front) g.drawImage(sp.front, Z - sp.D, Z - sp.D);
      if (sp.ring) g.drawImage(sp.ring, Z - sp.rz, Z - sp.rz);
    }
    ctx.globalAlpha = ha; ctx.drawImage(sp.baked, p.x - Z, p.y - Z); ctx.globalAlpha = 1;
    this.drawSpots(p, sp.rs, sp.te, ha);
  }
  initGalaxyBgGL() {
    if (this.galaxyBgGL !== undefined) return this.galaxyBgGL;
    const cv = document.createElement('canvas');
    const gl = cv.getContext('webgl2', { alpha: false, antialias: false, powerPreference: 'high-performance' });
    if (!gl) { this.galaxyBgGL = null; return null; }
    const vsSrc = `#version 300 es
      in vec2 aPos;
      out vec2 vUv;
      void main() { vUv = aPos * 0.5 + 0.5; gl_Position = vec4(aPos, 0.0, 1.0); }`;
    const fsSrc = "#version 300 es\nprecision highp float;\n// Shared noise, blackbody, and procedural sky functions for Vault Galaxy\n\nfloat hash12(vec2 p) {\n  vec3 p3 = fract(vec3(p.xyx) * 0.1031);\n  p3 += dot(p3, p3.yzx + 33.33);\n  return fract((p3.x + p3.y) * p3.z);\n}\n\nfloat hash13(vec3 p3) {\n  p3 = fract(p3 * 0.1031);\n  p3 += dot(p3, p3.zyx + 31.32);\n  return fract((p3.x + p3.y) * p3.z);\n}\n\nvec3 hash33(vec3 p3) {\n  p3 = fract(p3 * vec3(0.1031, 0.1030, 0.0973));\n  p3 += dot(p3, p3.yxz + 33.33);\n  return fract((p3.xxy + p3.yxx) * p3.zyx);\n}\n\n// Interleaved gradient noise for per-frame jitter\nfloat ign(vec2 fragCoord) {\n  vec3 magic = vec3(0.06711056, 0.00583715, 52.9829189);\n  return fract(magic.z * fract(dot(fragCoord, magic.xy)));\n}\n\nfloat noise3(vec3 x) {\n  vec3 i = floor(x);\n  vec3 f = fract(x);\n  f = f * f * (3.0 - 2.0 * f);\n\n  return mix(\n    mix(\n      mix(hash13(i + vec3(0, 0, 0)), hash13(i + vec3(1, 0, 0)), f.x),\n      mix(hash13(i + vec3(0, 1, 0)), hash13(i + vec3(1, 1, 0)), f.x),\n      f.y\n    ),\n    mix(\n      mix(hash13(i + vec3(0, 0, 1)), hash13(i + vec3(1, 0, 1)), f.x),\n      mix(hash13(i + vec3(0, 1, 1)), hash13(i + vec3(1, 1, 1)), f.x),\n      f.y\n    ),\n    f.z\n  );\n}\n\nfloat fbm2(vec3 p) {\n  return 0.65 * noise3(p) + 0.35 * noise3(p * 2.07 + vec3(13.1, 27.3, 9.7));\n}\n\nfloat ridged2(vec3 p) {\n  float n0 = 1.0 - abs(noise3(p) * 2.0 - 1.0);\n  float n1 = 1.0 - abs(noise3(p * 2.13 + vec3(7.3, 19.9, 23.1)) * 2.0 - 1.0);\n  return 0.65 * n0 * n0 + 0.35 * n1 * n1;\n}\n\nfloat fbm5(vec3 p) {\n  float sum = 0.0;\n  float amp = 0.5;\n  for (int i = 0; i < 5; i++) {\n    sum += amp * noise3(p);\n    p = p * 2.03 + vec3(17.1, 31.7, 11.3);\n    amp *= 0.5;\n  }\n  return sum;\n}\n\nfloat ridgedFbm(vec3 p) {\n  float sum = 0.0;\n  float amp = 0.5;\n  float weight = 1.0;\n  for (int i = 0; i < 4; i++) {\n    float n = 1.0 - abs(noise3(p) * 2.0 - 1.0);\n    n = n * n * weight;\n    weight = clamp(n * 1.6, 0.0, 1.0);\n    sum += n * amp;\n    p = p * 2.11 + vec3(7.3, 19.9, 23.1);\n    amp *= 0.5;\n  }\n  return sum;\n}\n\n// Approximate Planckian blackbody RGB (1000K .. 12000K)\nvec3 blackbodyColor(float kelvin) {\n  float t = clamp(kelvin, 1000.0, 12000.0) / 100.0;\n  vec3 col;\n\n  if (t <= 66.0) {\n    col.r = 1.0;\n    col.g = clamp(0.390081578769 * log(t) - 0.631841443788, 0.0, 1.0);\n  } else {\n    float x = t - 60.0;\n    col.r = clamp(1.29293618606 * pow(x, -0.1332047592), 0.0, 1.0);\n    col.g = clamp(1.1298908609 * pow(x, -0.0755148492), 0.0, 1.0);\n  }\n\n  if (t >= 66.0) {\n    col.b = 1.0;\n  } else if (t <= 19.0) {\n    col.b = 0.0;\n  } else {\n    col.b = clamp(0.54320678911 * log(t - 10.0) - 1.19625408914, 0.0, 1.0);\n  }\n\n  // Convert sRGB-ish curve to linear\n  return pow(col, vec3(2.2));\n}\n\n// Procedural starfield + faint gray nebula + optional lensing checkerboard\nvec3 sampleSky(vec3 dir, float starDensity, float time, float debugChecker) {\n  vec3 d = normalize(dir);\n\n  if (debugChecker > 0.5) {\n    float lon = atan(d.z, d.x);\n    float lat = asin(clamp(d.y, -1.0, 1.0));\n    float gridLon = floor(lon / 0.261799); // 15 deg\n    float gridLat = floor(lat / 0.261799);\n    float check = mod(gridLon + gridLat, 2.0);\n    vec3 checkerCol = mix(vec3(0.06), vec3(0.32), check);\n    // Subtle equator & meridian highlight\n    if (abs(lat) < 0.02 || abs(lon) < 0.02) {\n      checkerCol = vec3(0.6, 0.75, 0.9);\n    }\n    return checkerCol;\n  }\n\n  vec3 skyCol = vec3(0.0);\n\n  // Multi-layer procedural stars\n  if (starDensity <= 0.005) return skyCol;\n  float densityScale = clamp(starDensity, 0.1, 3.0);\n  float threshold = mix(0.93, 0.72, clamp((densityScale - 0.1) / 2.9, 0.0, 1.0));\n\n  for (int layer = 0; layer < 2; layer++) {\n    float cellFreq = layer == 0 ? 85.0 : 155.0;\n    vec3 p = d * cellFreq;\n    vec3 cell = floor(p);\n    vec3 f = fract(p);\n\n    vec3 rnd = hash33(cell + float(layer) * 41.7);\n    if (rnd.x > threshold) {\n      vec3 starPos = vec3(0.22) + 0.56 * fract(rnd * 13.37);\n      float dist = length(f - starPos);\n      float size = mix(0.07, 0.14, rnd.y);\n      float star = smoothstep(size, 0.0, dist);\n      star = pow(star, 2.0);\n\n      // Subtle twinkle\n      float twinkle = 0.80 + 0.20 * sin(time * (1.2 + rnd.z * 2.5) + rnd.y * 62.8);\n      float bright = mix(0.55, 2.4, rnd.z * rnd.z) * twinkle;\n\n      // Realistic stellar spectral colours (O/B blue-white, A white, G warm gold, K/M amber)\n      vec3 starTint = rnd.y < 0.28 ? vec3(0.72, 0.85, 1.0) : rnd.y < 0.68 ? vec3(0.96, 0.97, 1.0) : rnd.y < 0.88 ? vec3(1.0, 0.93, 0.78) : vec3(1.0, 0.76, 0.56);\n      skyCol += starTint * star * bright * (layer == 0 ? 1.15 : 0.80);\n    }\n  }\n\n  return skyCol;\n}\n\nin vec2 vUv;\nout vec4 fragColor;\n\nuniform vec3 uCamPos;\nuniform vec3 uCamRight;\nuniform vec3 uCamUp;\nuniform vec3 uCamForward;\nuniform vec2 uScreenSize;\nuniform vec2 uCenterPx;\nuniform float uFocalLen;\nuniform float uTime;\nuniform float uFrameIndex;\nuniform int uMaxSteps;\nuniform int uPreset; // 0 = Cinematic (nebula key), 1 = Golden, 2 = Physical\n\nuniform vec3 uDiskNormal;\nuniform vec3 uDiskRight;\nuniform vec3 uDiskForward;\n\nuniform float uBeaming;\nuniform float uStarDensity;\nuniform float uBlackHoleScale;\nuniform float uEnabled;\nuniform float uDebugChecker;\nuniform float uExposure;\nuniform float uDiskSpeed;\nuniform float uTwinkleSpeed;\nuniform vec3 uBgTint;\nuniform vec3 uBhTint;\nuniform float uJetIntensity;\nuniform vec3 uJetColor;\nuniform vec4 uJetParams;\nuniform int uJetShape;\nuniform int uSkyStyle;\nuniform vec4 uLensParams;\nuniform vec3 uLensColor;\nuniform float uNebulaIntensity;\nuniform float uDiskThickness;\nuniform float uDiskOpacity;\n\n\n\nconst float R_S = 2.0;\nconst float R_IN = 6.0;\nconst float B_CRIT = 5.196152; // 3*sqrt(3) M : shadow edge (photon sphere impact parameter)\n\n// Disk extent depends on preset (cinematic disk is wider, like the reference)\nfloat gROut = 20.0;\nfloat gRB = 24.0;\n\nvec3 toLinear(vec3 srgb) {\n  return pow(max(srgb, vec3(0.0)), vec3(2.2));\n}\n\n// Inverse of the ACES curve used by the tone-map pass (exposure ~1.05).\n// Lets us author colors directly as the sRGB values seen in the reference video.\nvec3 dispToHdr(vec3 srgb) {\n  vec3 y = clamp(pow(max(srgb, vec3(0.0)), vec3(2.2)), 0.0, 0.965);\n  vec3 A = 2.51 - 2.43 * y;\n  vec3 B = 0.03 - 0.59 * y;\n  vec3 C = -0.14 * y;\n  return ((-B + sqrt(B * B - 4.0 * A * C)) / (2.0 * A)) / 1.05;\n}\n\nvec3 applyBhTint(vec3 col) {\n  if (uBhTint.x < 0.0) return col;\n  float lum = dot(col, vec3(0.2126, 0.7152, 0.0722));\n  vec3 tLin = toLinear(clamp(uBhTint, vec3(0.02), vec3(1.0)));\n  vec3 tinted = mix(tLin * lum * 1.45, vec3(lum * 1.15), smoothstep(0.65, 2.4, lum));\n  return mix(col, tinted, 0.88);\n}\n\nvec3 geoAccel(vec3 x, float h2) {\n  float r2 = dot(x, x);\n  float r5 = r2 * r2 * sqrt(r2);\n  return -3.0 * h2 * x / max(r5, 1e-6);\n}\n\n// renorm = true keeps the legacy (stylised) integrator used by Golden/Physical;\n// the cinematic preset integrates the exact photon orbit (shadow at b = 3*sqrt(3) M).\nvoid rk4Step(inout vec3 x, inout vec3 v, float h2, float dl, bool renorm) {\n  vec3 k1x = v;\n  vec3 k1v = geoAccel(x, h2);\n\n  vec3 x2 = x + 0.5 * dl * k1x;\n  vec3 v2 = v + 0.5 * dl * k1v;\n  vec3 k2x = v2;\n  vec3 k2v = geoAccel(x2, h2);\n\n  vec3 x3 = x + 0.5 * dl * k2x;\n  vec3 v3 = v + 0.5 * dl * k2v;\n  vec3 k3x = v3;\n  vec3 k3v = geoAccel(x3, h2);\n\n  vec3 x4 = x + dl * k3x;\n  vec3 v4 = v + dl * k3v;\n  vec3 k4x = v4;\n  vec3 k4v = geoAccel(x4, h2);\n\n  x += (dl / 6.0) * (k1x + 2.0 * k2x + 2.0 * k3x + k4x);\n  v += (dl / 6.0) * (k1v + 2.0 * k2v + 2.0 * k3v + k4v);\n  if (renorm) {\n    v = normalize(v);\n  }\n}\n\n// ---------------------------------------------------------------------------\n// Cinematic palettes (sRGB values sampled from the reference footage)\n// ---------------------------------------------------------------------------\n\n// Accretion disk: dusk slate -> mauve -> dusty rose -> peach -> cream -> icy white\nvec3 cinematicDiskPalette(float t) {\n  vec3 c0 = vec3(0.150, 0.160, 0.230);\n  vec3 c1 = vec3(0.290, 0.265, 0.345);\n  vec3 c2 = vec3(0.520, 0.420, 0.490);\n  vec3 c3 = vec3(0.735, 0.580, 0.660);\n  vec3 c4 = vec3(0.940, 0.780, 0.800);\n  vec3 c5 = vec3(0.990, 0.890, 0.870);\n  vec3 c6 = vec3(0.960, 0.930, 0.940);\n  t = clamp(t, 0.0, 1.2);\n  if (t < 0.18) return mix(c0, c1, t / 0.18);\n  if (t < 0.36) return mix(c1, c2, (t - 0.18) / 0.18);\n  if (t < 0.55) return mix(c2, c3, (t - 0.36) / 0.19);\n  if (t < 0.75) return mix(c3, c4, (t - 0.55) / 0.20);\n  if (t < 0.93) return mix(c4, c5, (t - 0.75) / 0.18);\n  return mix(c5, c6, (t - 0.93) / 0.27);\n}\n\n// Inside the shadow: steel-blue core brightening to an icy rim\nvec3 cinematicShadowPalette(float q) {\n  vec3 c0 = vec3(0.470, 0.620, 0.730);\n  vec3 c1 = vec3(0.530, 0.680, 0.780);\n  vec3 c2 = vec3(0.640, 0.770, 0.850);\n  vec3 c3 = vec3(0.720, 0.830, 0.900);\n  vec3 c4 = vec3(0.930, 0.980, 1.000);\n  q = clamp(q, 0.0, 1.0);\n  if (q < 0.55) return mix(c0, c1, q / 0.55);\n  if (q < 0.82) return mix(c1, c2, (q - 0.55) / 0.27);\n  if (q < 0.94) return mix(c2, c3, (q - 0.82) / 0.12);\n  return mix(c3, c4, (q - 0.94) / 0.06);\n}\n\n// Halo around the shadow, d = b / b_crit - 1\nvec3 cinematicHaloPalette(float d) {\n  vec3 c0 = vec3(0.955, 0.990, 1.000); // photon-ring rim\n  vec3 c1 = vec3(1.000, 0.980, 0.965); // cream\n  vec3 c2 = vec3(1.000, 0.930, 0.920); // pale peach\n  vec3 c3 = vec3(0.955, 0.830, 0.850); // pink\n  vec3 c4 = vec3(0.800, 0.680, 0.735); // dusty rose\n  vec3 c5 = vec3(0.360, 0.310, 0.370); // muted mauve\n  vec3 c6 = vec3(0.120, 0.115, 0.145); // dark slate\n  vec3 c7 = vec3(0.040, 0.042, 0.055); // deep dusk\n  vec3 cA = vec3(0.008, 0.010, 0.015); // dark void\n  if (d < 0.12) return mix(c0, c1, d / 0.12);\n  if (d < 0.30) return mix(c1, c2, (d - 0.12) / 0.18);\n  if (d < 0.50) return mix(c2, c3, (d - 0.30) / 0.20);\n  if (d < 0.75) return mix(c3, c4, (d - 0.50) / 0.25);\n  if (d < 1.05) return mix(c4, c5, (d - 0.75) / 0.30);\n  if (d < 1.45) return mix(c5, c6, (d - 1.05) / 0.40);\n  if (d < 2.00) return mix(c6, c7, (d - 1.45) / 0.55);\n  return mix(c7, cA, smoothstep(2.0, 3.0, d));\n}\n\nvec3 cinematicSkyBase() {\n  return dispToHdr(vec3(0.004, 0.005, 0.009));\n}\n\n// Signed \"screen up\" of the disk for a ray: +1 above the hole, -1 below\nfloat diskSideOnScreen(vec3 camX, vec3 dir) {\n  vec3 perp = camX - dir * dot(camX, dir);\n  vec3 nProj = uDiskNormal - dir * dot(uDiskNormal, dir);\n  float lp = length(perp);\n  float ln = length(nProj);\n  if (lp < 1e-4 || ln < 1e-3) return 0.0;\n  // perp is the closest-approach point measured from the hole\n  return dot(perp / lp, nProj / ln);\n}\n\n// Glow halo + photon ring + crimson crescent for an escaping ray (HDR)\nvec3 cinematicHalo(float b, float side) {\n  float d = max(b / B_CRIT - 1.0, 0.0);\n  vec3 disp = cinematicHaloPalette(d);\n\n  // faint concentric ripples in the outer halo\n  float ripple = 1.0 + 0.02 * sin(d * 15.0 - 0.6) * smoothstep(0.6, 1.6, d) * (1.0 - smoothstep(3.5, 6.0, d));\n  disp *= ripple;\n\n  vec3 hdr = max(dispToHdr(disp) - cinematicSkyBase(), vec3(0.0));\n\n  hdr *= mix(0.22, 0.55, smoothstep(0.06, 0.8, d)) * (1.0 - smoothstep(1.2, 2.8, d));\n  hdr *= mix(0.45, 1.0, min(1.0, smoothstep(-0.85, 0.25, side) + (1.0 - smoothstep(0.0, 0.35, d))));\n\n  // crisp Einstein / photon ring for clear gravitational lensing\n  float ring = exp(-pow(d / 0.025, 2.0));\n  vec3 pRingCol = uBhTint.x < 0.0 ? vec3(0.96, 0.99, 1.0) : mix(vec3(1.0), clamp(uBhTint, vec3(0.05), vec3(1.0)), 0.55);\n  hdr = applyBhTint(hdr) + dispToHdr(pRingCol) * ring * 1.45;\n  return hdr;\n}\n\n// Crimson crescent hugging the lower edge of the shadow (drawn over the disk)\nfloat cinematicCrescent(float b, float side) {\n  float d = b / B_CRIT - 1.0;\n  return exp(-pow((d - 0.14) / 0.055, 2.0)) * smoothstep(-0.5, -0.93, side) * 0.9;\n}\n\n// ---------------------------------------------------------------------------\n\nvec3 nebulaPalette(float t) {\n  vec3 c0 = toLinear(vec3(0.243, 0.051, 0.098)); // #3E0D19\n  vec3 c1 = toLinear(vec3(0.659, 0.137, 0.235)); // #A8233C\n  vec3 c2 = toLinear(vec3(0.722, 0.282, 0.604)); // #B8489A\n  vec3 c3 = toLinear(vec3(0.898, 0.545, 0.851)); // #E58BD9\n  vec3 c4 = toLinear(vec3(0.624, 0.847, 1.000)); // #9FD8FF\n  vec3 c5 = toLinear(vec3(0.918, 0.965, 1.000)); // #EAF6FF\n\n  if (t < 0.2) return mix(c0, c1, t / 0.2);\n  if (t < 0.42) return mix(c1, c2, (t - 0.2) / 0.22);\n  if (t < 0.64) return mix(c2, c3, (t - 0.42) / 0.22);\n  if (t < 0.84) return mix(c3, c4, (t - 0.64) / 0.2);\n  return mix(c4, c5, clamp((t - 0.84) / 0.26, 0.0, 1.0));\n}\n\nvec3 goldenPalette(float t) {\n  vec3 c0 = toLinear(vec3(0.45, 0.16, 0.04));\n  vec3 c1 = toLinear(vec3(0.910, 0.537, 0.227)); // #E8893A\n  vec3 c2 = toLinear(vec3(1.000, 0.784, 0.439)); // #FFC870\n  vec3 c3 = toLinear(vec3(1.000, 0.957, 0.878)); // #FFF4E0\n\n  if (t < 0.35) return mix(c0, c1, t / 0.35);\n  if (t < 0.72) return mix(c1, c2, (t - 0.35) / 0.37);\n  return mix(c2, c3, clamp((t - 0.72) / 0.35, 0.0, 1.0));\n}\n\nvec3 auroraPalette(float t) {\n  vec3 c0 = toLinear(vec3(0.03, 0.24, 0.28));\n  vec3 c1 = toLinear(vec3(0.14, 0.68, 0.64));\n  vec3 c2 = toLinear(vec3(0.48, 0.96, 0.82));\n  vec3 c3 = toLinear(vec3(0.88, 1.00, 0.96));\n  if (t < 0.35) return mix(c0, c1, t / 0.35);\n  if (t < 0.72) return mix(c1, c2, (t - 0.35) / 0.37);\n  return mix(c2, c3, clamp((t - 0.72) / 0.35, 0.0, 1.0));\n}\n\nvec3 crimsonPalette(float t) {\n  vec3 c0 = toLinear(vec3(0.28, 0.03, 0.08));\n  vec3 c1 = toLinear(vec3(0.78, 0.14, 0.24));\n  vec3 c2 = toLinear(vec3(1.00, 0.46, 0.52));\n  vec3 c3 = toLinear(vec3(1.00, 0.88, 0.90));\n  if (t < 0.35) return mix(c0, c1, t / 0.35);\n  if (t < 0.72) return mix(c1, c2, (t - 0.35) / 0.37);\n  return mix(c2, c3, clamp((t - 0.72) / 0.35, 0.0, 1.0));\n}\n\nvec3 amethystPalette(float t) {\n  vec3 c0 = toLinear(vec3(0.18, 0.05, 0.32));\n  vec3 c1 = toLinear(vec3(0.56, 0.24, 0.86));\n  vec3 c2 = toLinear(vec3(0.82, 0.56, 1.00));\n  vec3 c3 = toLinear(vec3(0.96, 0.90, 1.00));\n  if (t < 0.35) return mix(c0, c1, t / 0.35);\n  if (t < 0.72) return mix(c1, c2, (t - 0.35) / 0.37);\n  return mix(c2, c3, clamp((t - 0.72) / 0.35, 0.0, 1.0));\n}\n\nvec3 abyssalPalette(float t) {\n  vec3 c0 = toLinear(vec3(0.04, 0.10, 0.34));\n  vec3 c1 = toLinear(vec3(0.18, 0.46, 0.92));\n  vec3 c2 = toLinear(vec3(0.56, 0.84, 1.00));\n  vec3 c3 = toLinear(vec3(0.92, 0.97, 1.00));\n  if (t < 0.35) return mix(c0, c1, t / 0.35);\n  if (t < 0.72) return mix(c1, c2, (t - 0.35) / 0.37);\n  return mix(c2, c3, clamp((t - 0.72) / 0.35, 0.0, 1.0));\n}\n\n// Sample 3D disk noise with differential Keplerian rotation and flow-map crossfade\nvec2 sampleDiskTurbulence(float r, float phi, float y, float H) {\n  float omega = sqrt(1.0 / (r * r * r));\n  float cycle = 397.0; // ~2 orbits at r = 10M\n  float phase0 = fract((uTime * 12.0 * uDiskSpeed) / cycle);\n  float phase1 = fract(phase0 + 0.5);\n  float blend = abs(phase0 * 2.0 - 1.0);\n\n  float t0 = phase0 * cycle;\n  float t1 = phase1 * cycle;\n\n  float phi0 = phi - omega * t0;\n  float phi1 = phi - omega * t1;\n\n  // Logarithmic spiral twist without seam at phi = +-pi\n  float spiral = 2.6 * log(max(r, 1.0));\n  vec3 p0 = vec3(r * cos(phi0 + spiral) * 0.22, r * sin(phi0 + spiral) * 0.22, y / max(H, 0.05) * 0.35);\n  vec3 p1 = vec3(r * cos(phi1 + spiral) * 0.22, r * sin(phi1 + spiral) * 0.22, y / max(H, 0.05) * 0.35);\n\n  // Domain warp\n  vec3 warp0 = vec3(fbm5(p0 + vec3(3.1, 7.4, 1.2)), fbm5(p0 + vec3(9.2, 2.8, 5.1)), 0.0);\n  vec3 warp1 = vec3(fbm5(p1 + vec3(3.1, 7.4, 1.2)), fbm5(p1 + vec3(9.2, 2.8, 5.1)), 0.0);\n\n  float f0 = fbm5(p0 + warp0 * 1.15);\n  float f1 = fbm5(p1 + warp1 * 1.15);\n  float fbmVal = mix(f0, f1, blend);\n\n  float r0 = ridgedFbm(p0 * 1.45 + warp0 * 0.8);\n  float r1 = ridgedFbm(p1 * 1.45 + warp1 * 0.8);\n  float ridgeVal = mix(r0, r1, blend);\n\n  return vec2(fbmVal, ridgeVal);\n}\n\n// Cinematic disk noise: long azimuthal streaks + fine filaments + dust warp.\n// Angle is embedded as (cos, sin) so there is no seam at phi = +-pi.\nvec3 sampleDiskStreaks(float r, float phi, float y, float H) {\n  float omega = sqrt(1.0 / (r * r * r));\n  float cycle = 397.0;\n  float phase0 = fract((uTime * 12.0 * uDiskSpeed) / cycle);\n  float phase1 = fract(phase0 + 0.5);\n  float blend = abs(phase0 * 2.0 - 1.0);\n\n  float spiral = 1.6 * log(max(r, 1.0));\n  float a0 = phi - omega * phase0 * cycle + spiral;\n  float a1 = phi - omega * phase1 * cycle + spiral;\n  float yz = y / max(H, 0.05) * 0.25;\n\n  vec3 p0 = vec3(cos(a0) * 2.3, sin(a0) * 2.3, r * 2.8 + yz);\n  vec3 p1 = vec3(cos(a1) * 2.3, sin(a1) * 2.3, r * 2.8 + yz);\n\n  float w0 = fbm5(p0 * 0.6 + vec3(3.1, 7.4, 1.2));\n  float w1 = fbm5(p1 * 0.6 + vec3(3.1, 7.4, 1.2));\n\n  float f0 = fbm5(p0 + vec3(w0 * 1.4, -w0, w0 * 0.9));\n  float f1 = fbm5(p1 + vec3(w1 * 1.4, -w1, w1 * 0.9));\n\n  vec3 q0 = vec3(cos(a0) * 3.4, sin(a0) * 3.4, r * 5.2) + w0 * 1.1;\n  vec3 q1 = vec3(cos(a1) * 3.4, sin(a1) * 3.4, r * 5.2) + w1 * 1.1;\n  float r0 = ridgedFbm(q0);\n  float r1 = ridgedFbm(q1);\n\n  return vec3(mix(f0, f1, blend), mix(r0, r1, blend), mix(w0, w1, blend));\n}\n\nfloat dopplerFactor(vec3 x, vec3 v, float rDisk, float yDisk) {\n  vec3 radialDir = normalize(x - uDiskNormal * yDisk);\n  vec3 velDir = normalize(cross(uDiskNormal, radialDir));\n  float beta = sqrt(1.0 / max(rDisk - 2.0, 0.08));\n  beta = min(beta, 0.92);\n  float gamma = inversesqrt(max(1.0 - beta * beta, 0.04));\n  float cosTheta = dot(velDir, -normalize(v));\n  float g = sqrt(max(1.0 - 2.0 / rDisk, 0.001)) / (gamma * (1.0 - beta * cosTheta));\n  return clamp(g, 0.2, 2.6);\n}\n\nvoid evaluateDiskCinematic(\n  vec3 x,\n  vec3 v,\n  float rDisk,\n  float yDisk,\n  float phiDisk,\n  float H,\n  float ds,\n  inout vec3 accumColor,\n  inout float transmittance\n) {\n  float vert = exp(-(yDisk * yDisk) / (2.0 * H * H));\n  float innerFade = smoothstep(R_IN - 0.3, R_IN + 1.2, rDisk);\n  float outerFade = 1.0 - smoothstep(gROut - 18.0, gROut, rDisk);\n  float env = vert * innerFade * outerFade;\n  if (env < 0.002) return;\n\n  vec3 turb = sampleDiskStreaks(rDisk, phiDisk, yDisk, H);\n  float u = clamp((rDisk - R_IN) / (gROut - R_IN), 0.0, 1.0);\n\n  float strands = clamp(1.08 * turb.x + 0.85 * turb.y - 0.36, 0.0, 2.2);\n  float density = env * pow(strands, 1.75) * 2.35;\n  density *= mix(1.0, 0.55, u);\n\n  // sharper dark dust lanes in the streaks\n  float dust = smoothstep(0.48, 0.72, turb.z) * smoothstep(0.08, 0.50, u);\n\n  float g = dopplerFactor(x, v, rDisk, yDisk);\n  float beam = pow(g, 3.2 * uBeaming);\n\n  float heat = pow(1.0 - u, 1.7) * mix(1.0, g, 0.65 * clamp(uBeaming, 0.0, 1.5)) + (turb.x - 0.5) * 0.22 + turb.y * 0.08;\n  vec3 disp = cinematicDiskPalette(heat);\n  // cool slate wisps in the outskirts\n  disp = mix(disp, vec3(0.300, 0.380, 0.500), smoothstep(0.25, 0.85, u) * smoothstep(0.3, 0.65, turb.y) * 0.7);\n  vec3 col = applyBhTint(dispToHdr(disp));\n\n  float sigma = mix(1.6, 0.45, u);\n  float stepTau = sigma * density * ds;\n  float emitK = 0.62 * beam * (1.0 - dust * 0.8) * mix(0.85, 0.75, u);\n  vec3 emission = col * sigma * density * emitK;\n\n  accumColor += transmittance * emission * ds * clamp(uDiskOpacity, 0.1, 2.0);\n  transmittance *= exp(-stepTau);\n}\n\nvoid evaluateDiskStep(\n  vec3 x,\n  vec3 v,\n  float rDisk,\n  float yDisk,\n  float phiDisk,\n  float H,\n  float ds,\n  inout vec3 accumColor,\n  inout float transmittance\n) {\n  // Vertical Gaussian & radial soft bounds\n  float vert = exp(-(yDisk * yDisk) / (2.0 * H * H));\n  float innerFade = smoothstep(R_IN, R_IN + 1.0, rDisk);\n  float outerFade = 1.0 - smoothstep(gROut - 4.5, gROut, rDisk);\n  float baseEnvelope = vert * innerFade * outerFade;\n  if (baseEnvelope < 0.002) return;\n\n  vec2 turb = sampleDiskTurbulence(rDisk, phiDisk, yDisk, H);\n  float density = baseEnvelope * (0.45 + 0.75 * turb.x + 0.55 * turb.y);\n\n  // Optical depth: opaque inner core, wispy outer edge\n  float sigma = mix(1.35, 0.35, smoothstep(R_IN, gROut, rDisk));\n  float stepTau = sigma * density * ds;\n\n  // Novikov-Thorne temperature profile normalized to peak = 1.0\n  float xRatio = R_IN / rDisk;\n  float tempNorm = 3.345 * pow(xRatio, 0.75) * pow(max(0.0, 1.0 - sqrt(xRatio)), 0.25);\n\n  float g = dopplerFactor(x, v, rDisk, yDisk);\n\n  float T_obs = tempNorm * g;\n  float beamFactor = pow(g, 4.0 * uBeaming);\n\n  vec3 emitCol;\n  if (uPreset == 1) {\n    emitCol = goldenPalette(clamp(T_obs, 0.0, 1.1));\n  } else if (uPreset == 3) {\n    emitCol = auroraPalette(clamp(T_obs, 0.0, 1.1));\n  } else if (uPreset == 4) {\n    emitCol = crimsonPalette(clamp(T_obs, 0.0, 1.1));\n  } else if (uPreset == 5) {\n    emitCol = amethystPalette(clamp(T_obs, 0.0, 1.1));\n  } else if (uPreset == 6) {\n    emitCol = abyssalPalette(clamp(T_obs, 0.0, 1.1));\n  } else {\n    emitCol = blackbodyColor(clamp(T_obs, 0.05, 1.5) * 7000.0);\n  }\n\n  float emitStrength = (1.65 + 1.8 * turb.y) * density * beamFactor * (0.4 + 0.9 * tempNorm);\n  vec3 emission = applyBhTint(emitCol) * emitStrength;\n\n  accumColor += transmittance * emission * ds * clamp(uDiskOpacity, 0.1, 2.0);\n  transmittance *= exp(-stepTau);\n}\n\nvec3 skyFor(vec3 dir) {\n  vec3 s = sampleSky(dir, uStarDensity, uTime * uTwinkleSpeed, uDebugChecker);\n  if (uDebugChecker < 0.5) {\n    vec3 baseCol = (uBgTint.x < -1.5 || (uSkyStyle == 7 && uBgTint.x < 0.0)) ? vec3(0.0) : (uBgTint.x < 0.0 ? (uPreset == 0 ? cinematicSkyBase() : vec3(0.0)) : dispToHdr(uBgTint));\n    vec3 nebCol = vec3(0.0);\n    if (uSkyStyle == 7) {\n      // Real Space: pure pitch-black void + dense ultra-crisp pinpoint micro-stars & rare red/blue giants\n      if (uStarDensity > 0.005) {\n      vec3 d = normalize(dir);\n      float ds = clamp(uStarDensity, 0.2, 3.0);\n      // Dense pinpoint micro-star field\n      vec3 p1 = d * 175.0;\n      vec3 r1 = hash33(floor(p1));\n      float thr1 = mix(0.86, 0.56, clamp((ds - 0.2) / 2.8, 0.0, 1.0));\n      if (r1.x > thr1) {\n        vec3 sp = vec3(0.24) + 0.52 * fract(r1 * 13.7);\n        float dist = length(fract(p1) - sp);\n        float st = pow(smoothstep(0.14, 0.0, dist), 2.3);\n        float tw = 0.82 + 0.18 * sin(uTime * uTwinkleSpeed * (1.0 + r1.z * 2.2) + r1.y * 50.0);\n        vec3 col = r1.y < 0.25 ? vec3(0.76, 0.88, 1.0) : r1.y < 0.78 ? vec3(0.98, 0.98, 1.0) : vec3(1.0, 0.86, 0.68);\n        nebCol += col * st * (0.45 + 1.15 * r1.z * r1.z) * tw;\n      }\n      // Rare bright pinpoint anchor stars (vivid red-orange & blue-white giants like real night sky)\n      vec3 p2 = d * 75.0;\n      vec3 r2 = hash33(floor(p2) + vec3(71.3));\n      if (r2.x > 0.955) {\n        vec3 sp2 = vec3(0.24) + 0.52 * fract(r2 * 19.3);\n        float dist2 = length(fract(p2) - sp2);\n        float st2 = pow(smoothstep(0.10, 0.0, dist2), 2.2);\n        vec3 col2 = r2.y < 0.24 ? vec3(1.0, 0.36, 0.20) : r2.y < 0.56 ? vec3(0.72, 0.88, 1.0) : vec3(1.0, 0.97, 0.92);\n        nebCol += col2 * st2 * (1.4 + 1.8 * r2.z);\n      }\n      nebCol *= clamp(uNebulaIntensity, 0.0, 2.0);\n      }\n    } else if (uNebulaIntensity > 0.01 && uSkyStyle != 6) {\n      vec3 d = normalize(dir);\n      // Realistic tilted galactic plane coordinates\n      float gy = d.y * 0.84 + d.x * 0.44 - d.z * 0.32;\n      float band = exp(-pow(gy * 3.1, 2.0));\n      float wideBand = exp(-pow(gy * 1.45, 2.0));\n      if (uSkyStyle == 0) {\n        // Realistic Milky Way astrophotography: luminous core, Great Rift dark dust lanes, H-II knots, dense star dust\n        float n1 = fbm2(d * 3.6 + vec3(1.8, -0.9, 2.1));\n        float nFine = noise3(d * 11.5 + vec3(n1 * 1.4, -n1, 0.6));\n        float riftMask = exp(-pow((gy + 0.06 * (n1 - 0.5)) * 7.5, 2.0));\n        float rift = smoothstep(0.32, 0.72, ridged2(d * 5.8 + vec3(0.5, 2.2, -1.1))) * (0.45 + 0.55 * riftMask);\n        float bulge = exp(-pow(length(d - normalize(vec3(0.46, -0.24, 0.85))) * 2.3, 2.0));\n        float hii = pow(clamp(noise3(d * 9.5 + vec3(4.1, -2.2, 1.7)), 0.0, 1.0), 4.5) * band;\n        // Shimmering unresolved Milky Way micro-stars along the galactic plane\n        float starDust = 0.0;\n        if (band > 0.08) {\n          vec3 sp = d * 280.0;\n          vec3 sr = hash33(floor(sp));\n          if (sr.x > 0.86) {\n            float sd = length(fract(sp) - (vec3(0.18) + 0.64 * fract(sr * 11.3)));\n            starDust = pow(smoothstep(0.22, 0.0, sd), 2.0) * (0.4 + 0.9 * sr.z) * band * (1.0 - 0.75 * rift);\n          }\n        }\n        vec3 outerArm = mix(toLinear(vec3(0.16, 0.24, 0.42)), toLinear(vec3(0.48, 0.44, 0.54)), nFine);\n        vec3 coreGold = toLinear(vec3(0.95, 0.76, 0.50));\n        vec3 hiiRose = toLinear(vec3(0.88, 0.30, 0.46));\n        float glow = (band * (0.34 + 0.78 * n1) + bulge * 0.62) * (1.0 - 0.76 * rift);\n        nebCol = mix(outerArm, coreGold, clamp(bulge * 1.35 + n1 * 0.25, 0.0, 1.0)) * glow * 0.145 + hiiRose * hii * 0.14 + toLinear(vec3(0.92, 0.90, 0.86)) * starDust * 0.35;\n      } else if (uSkyStyle == 1) {\n        // Realistic Emission Nebula (Carina / Orion style): velvet black space + backlit dust & H-alpha/O-III clouds\n        float n1 = fbm2(d * 3.1 + vec3(1.1, 2.3, 0.4));\n        float n2 = ridged2(d * 5.2 + vec3(n1 * 1.3, -n1, 0.8));\n        float darkDust = smoothstep(0.50, 0.82, fbm2(d * 6.4 - vec3(1.8, 0.9, 2.2)));\n        float m = smoothstep(0.30, 0.82, n1) * (0.35 + 0.65 * wideBand) * (1.0 - 0.62 * darkDust);\n        vec3 cHa = toLinear(vec3(0.76, 0.22, 0.46));\n        vec3 cO3 = toLinear(vec3(0.14, 0.54, 0.72));\n        vec3 cVio = toLinear(vec3(0.36, 0.18, 0.58));\n        vec3 col = mix(mix(cVio, cHa, smoothstep(0.34, 0.76, n2)), cO3, smoothstep(0.56, 0.86, n1));\n        nebCol = col * m * (0.55 + 0.75 * n2) * 0.15;\n      } else if (uSkyStyle == 2) {\n        // Veil / Aurora Filament Nebula: delicate luminous emerald & sapphire ribbons on pitch-black space\n        float n1 = fbm2(d * 3.0 + vec3(0.0, 1.5, 2.2));\n        float rib = pow(clamp(ridged2(vec3(d.x * 4.8, d.y * 2.0, d.z * 4.8) + vec3(n1 * 1.4)), 0.0, 1.0), 1.65);\n        float m = rib * (0.35 + 0.65 * wideBand);\n        vec3 col = mix(toLinear(vec3(0.06, 0.32, 0.64)), toLinear(vec3(0.14, 0.82, 0.64)), smoothstep(0.34, 0.76, n1));\n        nebCol = col * m * 0.17;\n      } else if (uSkyStyle == 3) {\n        // Hubble Deep Field: crisp obsidian space + tiny distant spiral & elliptical galaxy glows\n        vec3 gp = d * 72.0;\n        vec3 gr = hash33(floor(gp));\n        float gal = 0.0;\n        vec3 gCol = vec3(0.0);\n        if (gr.x > 0.82) {\n          vec3 df = fract(gp) - (vec3(0.2) + 0.6 * fract(gr * 9.7));\n          float ell = length(vec3(df.x * 1.6, df.y * 0.9, df.z * 1.2));\n          gal = pow(smoothstep(0.28, 0.0, ell), 2.4) * (0.35 + 0.9 * gr.z);\n          gCol = gr.y < 0.35 ? toLinear(vec3(0.45, 0.66, 1.0)) : gr.y < 0.7 ? toLinear(vec3(1.0, 0.82, 0.56)) : toLinear(vec3(0.95, 0.55, 0.45));\n        }\n        float gCloud = pow(clamp(fbm2(d * 6.0 + vec3(3.2, -1.7, 0.9)), 0.0, 1.0), 3.4);\n        nebCol = gCol * gal * 0.45 + toLinear(vec3(0.20, 0.32, 0.62)) * gCloud * 0.09;\n      } else if (uSkyStyle == 4) {\n        // Supernova Remnant (Crab / Rosette): sharp crimson-amber shock filaments & dark dust knots\n        float n1 = fbm2(d * 3.1 + vec3(-1.4, 0.8, 2.5));\n        float fil = pow(clamp(ridged2(d * 5.8 + vec3(n1 * 1.35)), 0.0, 1.0), 1.9);\n        vec3 cRed = toLinear(vec3(0.84, 0.16, 0.24));\n        vec3 cOrg = toLinear(vec3(1.0, 0.56, 0.20));\n        vec3 cBlu = toLinear(vec3(0.24, 0.58, 1.0));\n        vec3 col = mix(mix(cRed, cOrg, smoothstep(0.40, 0.80, fil)), cBlu, smoothstep(0.60, 0.86, n1));\n        nebCol = col * (0.18 * smoothstep(0.38, 0.78, n1) + 0.95 * fil) * (0.35 + 0.65 * wideBand) * 0.16;\n      } else {\n        // Golden Pillars (Eagle Nebula): warm backlit amber-gold dust & deep teal cavity\n        float n1 = fbm2(d * 3.2 + vec3(2.1, -1.3, 0.6));\n        float rim = pow(clamp(ridged2(d * 5.2 + vec3(n1 * 1.15)), 0.0, 1.0), 1.75);\n        float dark = smoothstep(0.52, 0.84, fbm2(d * 6.0 - vec3(0.8, 2.1, 1.4)));\n        vec3 cTeal = toLinear(vec3(0.06, 0.28, 0.40));\n        vec3 cGold = toLinear(vec3(0.98, 0.70, 0.28));\n        vec3 col = mix(cTeal, cGold, smoothstep(0.34, 0.74, rim));\n        nebCol = col * (0.28 * smoothstep(0.34, 0.78, n1) + 0.85 * rim) * (1.0 - 0.55 * dark) * (0.40 + 0.60 * wideBand) * 0.16;\n      }\n      nebCol *= uNebulaIntensity;\n    }\n    s = (uPreset == 0 ? s * vec3(0.84, 0.80, 0.76) : s) + baseCol + nebCol;\n  }\n  return s;\n}\n\nvec3 evalQuasarJet(vec3 ro, vec3 rd, float maxDist) {\n  float jLen = clamp(uJetParams.x, 0.3, 3.0);\n  float jWid = clamp(uJetParams.y, 0.3, 2.5);\n  float jSpd = max(uJetParams.z, 0.0);\n  float jSpr = clamp(uJetParams.w, 0.2, 2.5);\n  float jetReach = max(gRB * 3.2, 160.0) * jLen;\n  float tClose = -dot(ro, rd);\n  vec3 cl = ro + rd * tClose;\n  float jDisc = jetReach * jetReach - dot(cl, cl);\n  if (jDisc <= 0.0) return vec3(0.0);\n  float jSqrt = sqrt(jDisc);\n  float t0 = max(0.0, tClose - jSqrt);\n  float t1 = min(maxDist, tClose + jSqrt);\n  if (t1 <= t0) return vec3(0.0);\n  // Tighten march interval to where ray actually crosses the polar jet cone\n  vec2 roH = vec2(dot(ro, uDiskRight), dot(ro, uDiskForward));\n  vec2 rdH = vec2(dot(rd, uDiskRight), dot(rd, uDiskForward));\n  float rdH2 = dot(rdH, rdH);\n  if (rdH2 > 1e-4) {\n    float tAxis = clamp(-dot(roH, rdH) / rdH2, t0, t1);\n    float ay0 = abs(dot(ro + rd * tAxis, uDiskNormal));\n    float cR0 = (1.1 * jWid + 0.18 * jSpr * ay0) * 2.6;\n    float span = cR0 / max(sqrt(rdH2), 0.15);\n    t0 = max(t0, tAxis - span);\n    t1 = min(t1, tAxis + span);\n    if (t1 <= t0) return vec3(0.0);\n  }\n  const int JSTEPS = 18;\n  float dt = (t1 - t0) / float(JSTEPS);\n  float jOff = ign(gl_FragCoord.xy + vec2(mod(uFrameIndex, 64.0) * 11.7));\n  float spd = max(uDiskSpeed, 0.1) * jSpd;\n  vec3 jCol = toLinear(clamp(uJetColor, vec3(0.02), vec3(1.0)));\n  vec3 jDeep = jCol * jCol * 0.75;\n  vec3 jHot = mix(jCol, vec3(1.0, 0.97, 1.0), 0.78);\n  vec3 accum = vec3(0.0);\n  for (int i = 0; i < JSTEPS; i++) {\n    float t = t0 + (float(i) + jOff) * dt;\n    vec3 p = ro + rd * t;\n    float yD = dot(p, uDiskNormal);\n    float ay = abs(yD);\n    if (ay < R_S * 0.75) continue;\n    float xD = dot(p, uDiskRight);\n    float zD = dot(p, uDiskForward);\n    float rD = length(vec2(xD, zD));\n    float maxR = (1.0 * jWid + 0.17 * jSpr * ay) * 2.8;\n    if (rD > maxR) continue;\n    float phi = atan(zD, xD);\n    float cPhi = cos(phi), sPhi = sin(phi);\n    float rLen = length(p);\n    float fadeIn = smoothstep(R_S * 0.75, R_S * 2.4, ay);\n    float fadeOut = (1.0 - smoothstep(jetReach * 0.14, jetReach * 0.80, rLen)) / (1.0 + (0.024 / jLen) * ay);\n    float env = fadeIn * fadeOut;\n    float bulb = exp(-pow((ay - 2.3) / 1.9, 2.0)) * exp(-pow(rD / (1.6 * jWid), 2.0));\n    vec3 emit = vec3(0.0);\n    if (uJetShape == 0) {\n      float tubeR = (0.48 * jWid + 0.105 * jSpr * ay);\n      float shellW = max(0.24 * jWid, tubeR * 0.28);\n      float shell = exp(-pow((rD - tubeR) / shellW, 2.0));\n      float mist = exp(-pow(rD / max(tubeR * 1.15, 0.2), 2.0)) * 0.14;\n      float warp = 0.7 * noise3(vec3(cPhi * 1.5, sPhi * 1.5, ay * 0.05 - uTime * 1.8 * spd));\n      float s1 = pow(0.5 + 0.5 * cos(phi * 3.0 - ay * 0.24 + uTime * 3.2 * spd + warp * 2.2), 6.0);\n      float s2 = pow(0.5 + 0.5 * cos(phi * 2.0 + ay * 0.19 - uTime * 2.5 * spd - warp * 1.8), 7.0);\n      float s3 = pow(0.5 + 0.5 * cos(phi * 4.0 - ay * 0.31 + uTime * 4.1 * spd + 1.4), 8.0);\n      float fil = shell * (0.14 + 1.25 * s1 + 1.0 * s2 + 0.8 * s3);\n      vec3 cFil = mix(jCol, jHot, clamp((s1 + s2) * 0.5, 0.0, 1.0));\n      emit = cFil * (fil * 0.045 + mist * 0.014) + jHot * bulb * 0.15;\n    } else if (uJetShape == 2) {\n      float beamR = (0.24 + 0.02 * jSpr * ay) * jWid;\n      float core = exp(-pow(rD / beamR, 1.85));\n      float aura = exp(-pow(rD / (beamR * 3.4), 1.5)) * 0.24;\n      float streak = 0.75 + 0.45 * noise3(vec3(cPhi * 2.5, sPhi * 2.5, ay * 0.055 - uTime * 4.2 * spd));\n      emit = jCol * aura * streak * 0.048 + jHot * (core * streak * 0.11 + bulb * 0.12);\n    } else {\n      float coneR = (0.65 * jWid + 0.135 * jSpr * ay);\n      float spineR = (0.22 + 0.02 * ay) * jWid;\n      float rays = pow(clamp(ridged2(vec3(cPhi * 4.5, sPhi * 4.5, ay * 0.038 - uTime * 2.6 * spd)), 0.0, 1.0), 2.3);\n      float wisps = pow(clamp(noise3(vec3(cPhi * 1.8, sPhi * 1.8, ay * 0.025 - uTime * 1.5 * spd)), 0.0, 1.0), 1.7);\n      float radNorm = rD / coneR;\n      float plume = exp(-radNorm * radNorm * 1.6) * (0.08 * wisps + 0.95 * rays * (0.3 + 0.7 * wisps));\n      float spine = exp(-pow(rD / spineR, 1.9)) * exp(-ay * (0.018 / jLen)) * (0.65 + 0.45 * rays);\n      vec3 cOuter = mix(jDeep, jCol, clamp(rays * 1.5, 0.0, 1.0));\n      emit = cOuter * plume * 0.034 + jHot * (spine * 0.08 + bulb * 0.10);\n    }\n    accum += emit * env * dt;\n  }\n  return accum * uJetIntensity;\n}\n\nvec3 evalLensRim(float bImpact) {\n  if (uLensParams.y <= 0.005) return vec3(0.0);\n  float rimR = B_CRIT * 2.85 * clamp(uLensParams.z, 0.5, 2.0);\n  float dRim = (bImpact - rimR) / max(rimR * 0.24, 0.5);\n  float glow = exp(-dRim * dRim) * 0.22 + exp(-pow(dRim * 3.0, 2.0)) * 0.18;\n  vec3 lCol = toLinear(clamp(uLensColor, vec3(0.02), vec3(1.0)));\n  return lCol * glow * uLensParams.y;\n}\n\nvoid main() {\n  vec2 px = vec2(vUv.x * uScreenSize.x, (1.0 - vUv.y) * uScreenSize.y);\n  vec2 uv = (px - uCenterPx) / max(uFocalLen, 1.0);\n  vec3 rayDir = normalize(uCamRight * uv.x + uCamUp * uv.y + uCamForward);\n  vec2 skyUv = (px - uCenterPx) / max(min(uScreenSize.x, uScreenSize.y) * 0.85, 1.0);\n  vec3 skyBaseDir = normalize(uCamRight * skyUv.x + uCamUp * skyUv.y + uCamForward);\n\n  bool cinematic = uPreset == 0;\n  if (cinematic) {\n    gROut = 48.0;\n    gRB = 52.0;\n  }\n\n  if (uEnabled < 0.5) {\n    vec3 _s0 = max(skyFor(skyBaseDir), vec3(0.0)) * uExposure;\n    vec3 _m0 = clamp((_s0 * (2.51 * _s0 + 0.03)) / (_s0 * (2.43 * _s0 + 0.59) + 0.14), 0.0, 1.0);\n    fragColor = vec4(pow(_m0, vec3(1.0 / 2.2)), 1.0);\n    return;\n  }\n\n  vec3 x = uCamPos / max(uBlackHoleScale, 0.1);\n  vec3 x0 = x;\n  vec3 v = rayDir;\n  float camDist = length(x);\n  float rEscape = gRB + 4.0;\n\n  float side = cinematic ? diskSideOnScreen(x, v) : 0.0;\n\n  // Numerically stable bounding sphere intersection (no float32 cancellation at huge camDist)\n  float tClose = -dot(x, v);\n  vec3 clPos = x + v * tClose;\n  float d2 = dot(clPos, clPos);\n  float disc = gRB * gRB - d2;\n  bool behindCam = tClose < 0.0 && dot(x, x) > gRB * gRB;\n\n  bool tooTiny = (gRB * uFocalLen) / max(camDist, 1.0) < 0.8;\n  if (disc < 0.0 || behindCam || tooTiny) {\n    // Ray misses bounding sphere -> weak-field deflection alpha ~ 4M / b_impact\n    float bImpact = sqrt(max(d2, 0.0));\n    float lensK = clamp(uLensParams.x, 0.0, 2.5);\n    float alpha = (4.0 * lensK * clamp(uLensParams.z, 0.5, 2.0)) / max(bImpact, 0.5);\n    vec3 perp = clPos;\n    float perpLen = length(perp);\n    vec3 bentDir = v;\n    if (perpLen > 1e-4 && !tooTiny && lensK > 0.005) {\n      bentDir = normalize(v - (perp / perpLen) * min(alpha, 1.2));\n    }\n    vec3 skyCol = skyFor(normalize(skyBaseDir + (bentDir - v)));\n    if (cinematic && !tooTiny) {\n      skyCol += cinematicHalo(bImpact, side);\n    }\n    if (!tooTiny) {\n      skyCol += evalLensRim(bImpact);\n    }\n    if (uJetIntensity > 0.01 && !tooTiny) {\n      skyCol += evalQuasarJet(x0, rayDir, 1e5);\n    }\n    vec3 _h1 = max(skyCol, vec3(0.0)) * uExposure;\n    vec3 _m1 = clamp((_h1 * (2.51 * _h1 + 0.03)) / (_h1 * (2.43 * _h1 + 0.59) + 0.14), 0.0, 1.0);\n    fragColor = vec4(pow(_m1, vec3(1.0 / 2.2)), 1.0);\n    return;\n  }\n\n  // Advance ray straight to bounding sphere entry if camera is outside\n  float jitter = ign(gl_FragCoord.xy + vec2(mod(uFrameIndex, 64.0) * 17.3));\n  if (dot(x, x) > gRB * gRB) {\n    float tEntry = tClose - sqrt(disc);\n    x += v * max(0.0, tEntry + jitter * 0.15);\n  } else {\n    x += v * (jitter * 0.05);\n  }\n\n  vec3 crossXV = cross(x, v);\n  float h2 = dot(crossXV, crossXV);\n  float bImpact = sqrt(h2);\n\n  vec3 accumColor = vec3(0.0);\n  float transmittance = 1.0;\n  bool captured = false;\n  bool exhausted = false;\n  float minR = 1e6;\n\n  for (int step = 0; step < 600; step++) {\n    if (step >= uMaxSteps) {\n      exhausted = true;\n      break;\n    }\n\n    float r = length(x);\n    minR = min(minR, r);\n\n    if (r < R_S * 1.01) {\n      captured = true;\n      break;\n    }\n\n    if (r > rEscape && dot(x, v) > 0.0) {\n      break;\n    }\n\n    float dl = clamp(0.06 * r, 0.02, 2.0);\n\n    // Check proximity to volumetric accretion disk\n    float yDisk = dot(x, uDiskNormal);\n    float xD = dot(x, uDiskRight);\n    float zD = dot(x, uDiskForward);\n    float rDisk = length(vec2(xD, zD));\n    float H = (cinematic ? 0.016 : 0.026) * max(rDisk, R_IN) * clamp(uDiskThickness, 0.3, 2.5);\n\n    if (abs(yDisk) < 4.0 * H && rDisk >= R_IN - 0.6 && rDisk <= gROut + 0.6) {\n      dl = min(dl, max(0.016, 0.25 * H));\n      float phiDisk = atan(zD, xD);\n      if (cinematic) {\n        evaluateDiskCinematic(x, v, rDisk, yDisk, phiDisk, H, dl, accumColor, transmittance);\n      } else {\n        evaluateDiskStep(x, v, rDisk, yDisk, phiDisk, H, dl, accumColor, transmittance);\n      }\n      if (transmittance < 0.01) {\n        transmittance = 0.0;\n        break;\n      }\n    }\n\n    rk4Step(x, v, h2, dl, !cinematic);\n  }\n\n  vec3 finalCol = accumColor;\n\n  if (exhausted && !cinematic && length(x) < R_S * 1.6) {\n    captured = true;\n  }\n\n  if (captured) {\n    if (cinematic) {\n      // Steel-blue shadow interior brightening towards the icy rim\n      float q = bImpact / B_CRIT;\n      vec3 shadowCol = dispToHdr(cinematicShadowPalette(q));\n      finalCol += transmittance * shadowCol;\n    }\n  } else {\n    if (cinematic) {\n      finalCol += transmittance * cinematicHalo(bImpact, side);\n      vec3 crescCol = uBhTint.x < 0.0 ? vec3(0.910, 0.280, 0.240) : clamp(uBhTint * 1.05, vec3(0.05), vec3(1.0));\n      finalCol = mix(finalCol, dispToHdr(crescCol), cinematicCrescent(bImpact, side));\n    } else {\n      // Subtle photon-ring scatter near r ~ 3M\n      float photonGlow = exp(-pow((minR - 2.95) / 0.28, 2.0)) * 0.25;\n      vec3 baseRing = uPreset == 3 ? vec3(0.68, 1.0, 0.92) : uPreset == 4 ? vec3(1.0, 0.68, 0.74) : uPreset == 5 ? vec3(0.88, 0.72, 1.0) : uPreset == 6 ? vec3(0.72, 0.88, 1.0) : vec3(1.0, 0.95, 0.86);\n      vec3 ringTint = toLinear(uBhTint.x < 0.0 ? baseRing : mix(vec3(1.0), clamp(uBhTint, vec3(0.05), vec3(1.0)), 0.75));\n      finalCol += transmittance * ringTint * photonGlow;\n    }\n\n    if (transmittance > 0.005) {\n      float lensK = clamp(uLensParams.x, 0.0, 2.5);\n      float alphaOut = (4.0 * lensK * clamp(uLensParams.z, 0.5, 2.0)) / max(bImpact, 0.5);\n      float pLen = length(clPos);\n      vec3 weakDir = (pLen > 1e-4 && lensK > 0.005) ? normalize(rayDir - (clPos / pLen) * min(alphaOut, 1.2)) : rayDir;\n      vec3 rkDir = normalize(mix(rayDir, v, clamp(lensK, 0.0, 1.6)));\n      float edgeBlend = smoothstep(gRB * 0.58, gRB * 0.99, bImpact);\n      vec3 skyDir = normalize(mix(rkDir, weakDir, edgeBlend));\n      finalCol += transmittance * (skyFor(normalize(skyBaseDir + (skyDir - rayDir))) + evalLensRim(bImpact));\n    }\n  }\n\n  if (uJetIntensity > 0.01) {\n    float jetMaxD = captured ? max(0.0, camDist - R_S * 0.5) : 1e5;\n    finalCol += evalQuasarJet(x0, rayDir, jetMaxD);\n  }\n\n  vec3 _h2 = max(finalCol, vec3(0.0)) * uExposure;\n  vec3 _m2 = clamp((_h2 * (2.51 * _h2 + 0.03)) / (_h2 * (2.43 * _h2 + 0.59) + 0.14), 0.0, 1.0);\n  fragColor = vec4(pow(_m2, vec3(1.0 / 2.2)), 1.0);\n}\n";
    const comp = (tp, src) => {
      const s = gl.createShader(tp); gl.shaderSource(s, src); gl.compileShader(s);
      if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) { console.error('GalaxyBg shader error:', gl.getShaderInfoLog(s)); return null; }
      return s;
    };
    const vs = comp(gl.VERTEX_SHADER, vsSrc), fs = comp(gl.FRAGMENT_SHADER, fsSrc);
    if (!vs || !fs) { this.galaxyBgGL = null; return null; }
    const prog = gl.createProgram(); gl.attachShader(prog, vs); gl.attachShader(prog, fs); gl.linkProgram(prog);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) { this.galaxyBgGL = null; return null; }
    const buf = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1,-1, 1,-1, -1,1, 1,1]), gl.STATIC_DRAW);
    const U = (n) => gl.getUniformLocation(prog, n);
    this.galaxyBgGL = {
      cv, gl, prog, buf,
      aPos: gl.getAttribLocation(prog, 'aPos'),
      uCamPos: U('uCamPos'), uCamRight: U('uCamRight'), uCamUp: U('uCamUp'), uCamForward: U('uCamForward'),
      uScreenSize: U('uScreenSize'), uCenterPx: U('uCenterPx'), uFocalLen: U('uFocalLen'),
      uTime: U('uTime'), uFrameIndex: U('uFrameIndex'), uMaxSteps: U('uMaxSteps'), uPreset: U('uPreset'),
      uDiskNormal: U('uDiskNormal'), uDiskRight: U('uDiskRight'), uDiskForward: U('uDiskForward'),
      uBeaming: U('uBeaming'), uStarDensity: U('uStarDensity'), uBlackHoleScale: U('uBlackHoleScale'),
      uEnabled: U('uEnabled'), uDebugChecker: U('uDebugChecker'), uExposure: U('uExposure'), uDiskSpeed: U('uDiskSpeed'), uTwinkleSpeed: U('uTwinkleSpeed'), uBgTint: U('uBgTint'), uBhTint: U('uBhTint'),
      uJetIntensity: U('uJetIntensity'), uJetColor: U('uJetColor'), uJetParams: U('uJetParams'), uJetShape: U('uJetShape'), uSkyStyle: U('uSkyStyle'), uLensParams: U('uLensParams'), uLensColor: U('uLensColor'), uNebulaIntensity: U('uNebulaIntensity'), uDiskThickness: U('uDiskThickness'), uDiskOpacity: U('uDiskOpacity'),
      frameIdx: 0
    };
    return this.galaxyBgGL;
  }
  drawGalaxyBg(tMs, W, H, Cy, Sy, Cp, Sp, KZ, DD, ccx, ccy, GR) {
    const ctx = this.ctx;
    const ps = this.plugin.settings, TH = this.theme();
    const bhPr = settingOf(ps, 'blackHolePreset');
    const bhColKey = settingOf(ps, 'blackHoleColor');
    const hexRgb01 = (h) => { const n = parseInt(String(h || '#000000').slice(1), 16); return [((n >> 16) & 255) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255]; };
    const bhTint = bhColKey === 'custom' ? hexRgb01(settingOf(ps, 'blackHoleColorCustom')) : (BH_COLORS[bhColKey] || [-1, -1, -1]);
    const bgT = settingOf(ps, 'bgTint');
    const bgMap = {
      auto: TH.sky || [-1, -1, -1],
      void: [0.002, 0.002, 0.005],
      navy: [0.045, 0.072, 0.135],
      nebula: [0.095, 0.042, 0.145],
      ember: [0.130, 0.055, 0.032],
      ocean: [0.024, 0.078, 0.138],
      jade: [0.022, 0.096, 0.074],
      blood: [0.128, 0.030, 0.052],
      indigo: [0.046, 0.040, 0.152],
      plum: [0.105, 0.036, 0.122],
      slate: [0.062, 0.080, 0.104],
      charcoal: [0.086, 0.076, 0.068],
      custom: hexRgb01(settingOf(ps, 'bgTintCustom')),
    };
    const rawBg = settingOf(ps, 'showBgColor') ? (bgMap[bgT] || bgMap.auto) : [-2, -2, -2];
    const dkK = bgT === 'custom' ? 1 : 1.35 - 0.7 * (settingOf(ps, 'darkness') / 100);
    const bgV = rawBg[0] < 0 ? rawBg : [rawBg[0] * dkK, rawBg[1] * dkK, rawBg[2] * dkK];
    const G = this.initGalaxyBgGL();
    if (!G) {
      ctx.fillStyle = bgV[0] < -1.5 ? '#000000' : bgV[0] < 0 ? (TH.bg || '#0a0c11') : `rgb(${Math.round(Math.min(1, bgV[0]) * 255)},${Math.round(Math.min(1, bgV[1]) * 255)},${Math.round(Math.min(1, bgV[2]) * 255)})`;
      ctx.fillRect(0, 0, W, H);
      return;
    }
    const { cv, gl, prog, buf, aPos } = G;
    const qMode = settingOf(this.plugin.settings, 'quality');
    const scale = qMode === 'low' ? 0.32 : qMode === 'high' ? 0.65 : 0.42;
    const rw = Math.max(2, Math.min(1120, Math.floor(W * (this.dpr || 1) * scale)));
    const rh = Math.max(2, Math.min(1120, Math.floor(H * (this.dpr || 1) * scale)));
    if (cv.width !== rw || cv.height !== rh) { cv.width = rw; cv.height = rh; }
    gl.viewport(0, 0, rw, rh);
    gl.useProgram(prog);
    gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.enableVertexAttribArray(aPos);
    gl.vertexAttribPointer(aPos, 2, gl.FLOAT, false, 0, 0);

    const rx = Cy, ry = 0, rz = Sy;
    const ux = Sp * Sy, uy = Cp, uz = -Sp * Cy;
    const fx = -Cp * Sy, fy = Sp, fz = Cp * Cy;
    const camDist = (5.196152 * DD) / Math.max(GR * 1.65, 1.0);

    gl.uniform3f(G.uCamPos, -camDist * fx, -camDist * fy, -camDist * fz);
    gl.uniform3f(G.uCamRight, rx, ry, rz);
    gl.uniform3f(G.uCamUp, ux, uy, uz);
    gl.uniform3f(G.uCamForward, fx, fy, fz);
    gl.uniform2f(G.uScreenSize, W, H);
    gl.uniform2f(G.uCenterPx, ccx, ccy);
    gl.uniform1f(G.uFocalLen, DD * KZ);
    gl.uniform1f(G.uTime, tMs * 0.001);
    gl.uniform1f(G.uFrameIndex, G.frameIdx++);
    gl.uniform1i(G.uMaxSteps, qMode === 'low' ? 120 : qMode === 'high' ? 300 : 200);
    const bhMap = { nebula: 0, golden: 1, physical: 2, aurora: 3, crimson: 4, amethyst: 5, abyssal: 6 };
    gl.uniform1i(G.uPreset, bhMap[bhPr] ?? 0);
    gl.uniform3f(G.uDiskNormal, 0, 1, 0);
    gl.uniform3f(G.uDiskRight, 1, 0, 0);
    gl.uniform3f(G.uDiskForward, 0, 0, -1);
    gl.uniform1f(G.uBeaming, settingOf(ps, 'beaming') / 100);
    gl.uniform1f(G.uStarDensity, settingOf(ps, 'showBgStars') ? settingOf(ps, 'stars') / 100 : 0.0);
    gl.uniform1f(G.uBlackHoleScale, settingOf(ps, 'blackHoleScale') / 100);
    gl.uniform1f(G.uEnabled, settingOf(ps, 'blackHoleEnabled') ? 1.0 : 0.0);
    gl.uniform1f(G.uDebugChecker, 0.0);
    gl.uniform1f(G.uExposure, settingOf(ps, 'exposure') / 100);
    gl.uniform1f(G.uDiskSpeed, settingOf(ps, 'blackHoleSpeed') / 100);
    gl.uniform1f(G.uTwinkleSpeed, settingOf(ps, 'starTwinkle') / 100);
    gl.uniform3f(G.uBgTint, bgV[0], bgV[1], bgV[2]);
    if (G.uBhTint) gl.uniform3f(G.uBhTint, bhTint[0], bhTint[1], bhTint[2]);
    if (G.uJetIntensity) gl.uniform1f(G.uJetIntensity, settingOf(ps, 'bhJets') ? settingOf(ps, 'bhJetIntensity') / 100 : 0.0);
    if (G.uJetColor) {
      const jk = settingOf(ps, 'bhJetColor');
      const jMap = {
        theme: hexRgb01(TH.acc || '#efe0b0'),
        violet: [0.68, 0.30, 1.0],
        ice: [0.42, 0.80, 1.0],
        gold: [1.0, 0.76, 0.30],
        rose: [1.0, 0.42, 0.62],
        white: [0.95, 0.96, 1.0],
        emerald: [0.24, 0.95, 0.58],
        crimson: [1.0, 0.18, 0.32],
        amber: [1.0, 0.58, 0.18],
        magenta: [1.0, 0.20, 0.85],
        teal: [0.20, 0.92, 0.82],
        lavender: [0.78, 0.62, 1.0],
        sakura: [1.0, 0.58, 0.78],
        silver: [0.84, 0.88, 0.96],
        copper: [0.94, 0.54, 0.34],
        neoncyan: [0.05, 0.94, 1.0],
        custom: hexRgb01(settingOf(ps, 'bhJetColorCustom')),
      };
      const jv = jk === 'auto' ? (bhTint[0] >= 0 ? bhTint : [0.68, 0.30, 1.0]) : (jMap[jk] || [0.68, 0.30, 1.0]);
      gl.uniform3f(G.uJetColor, jv[0], jv[1], jv[2]);
    }
    if (G.uJetParams) gl.uniform4f(G.uJetParams, settingOf(ps, 'bhJetLength') / 100, settingOf(ps, 'bhJetWidth') / 100, settingOf(ps, 'bhJetSpeed') / 100, settingOf(ps, 'bhJetSpread') / 100);
    if (G.uJetShape) {
      const jsMap = { helix: 0, quasar: 1, beam: 2 };
      gl.uniform1i(G.uJetShape, jsMap[settingOf(ps, 'bhJetShape')] ?? 0);
    }
    if (G.uSkyStyle) {
      const skMap = { milkyway: 0, nebula: 1, aurora: 2, deepfield: 3, supernova: 4, pillars: 5, minimal: 6, starfield: 7 };
      gl.uniform1i(G.uSkyStyle, skMap[settingOf(ps, 'skyStyle')] ?? 7);
    }
    if (G.uLensParams) gl.uniform4f(G.uLensParams, settingOf(ps, 'lensStrength') / 100, settingOf(ps, 'lensRim') / 100, settingOf(ps, 'lensRadius') / 100, 0.0);
    if (G.uLensColor) {
      const lk = settingOf(ps, 'lensColor');
      const lMap = { theme: hexRgb01(TH.acc || '#efe0b0'), white: [0.96, 0.98, 1.0], gold: [1.0, 0.78, 0.36], ice: [0.50, 0.84, 1.0], violet: [0.74, 0.44, 1.0], crimson: [1.0, 0.28, 0.38], emerald: [0.28, 0.94, 0.62], cyan: [0.15, 0.94, 1.0], rose: [1.0, 0.50, 0.68], custom: hexRgb01(settingOf(ps, 'lensColorCustom')) };
      const lv = lk === 'auto' ? (bhTint[0] >= 0 ? bhTint : [0.85, 0.92, 1.0]) : (lMap[lk] || [0.85, 0.92, 1.0]);
      gl.uniform3f(G.uLensColor, lv[0], lv[1], lv[2]);
    }
    if (G.uNebulaIntensity) gl.uniform1f(G.uNebulaIntensity, (settingOf(ps, 'skyOpacity') / 100) * (settingOf(ps, 'nebulaIntensity') / 100));
    if (G.uDiskThickness) gl.uniform1f(G.uDiskThickness, settingOf(ps, 'diskThickness') / 100);
    if (G.uDiskOpacity) gl.uniform1f(G.uDiskOpacity, settingOf(ps, 'diskOpacity') / 100);

    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    ctx.drawImage(cv, 0, 0, W, H);
  }
  initCoreHoleGL() {
    if (this.coreHoleGL !== undefined) return this.coreHoleGL;
    const cv = document.createElement('canvas');
    cv.width = cv.height = 768;
    const gl = cv.getContext('webgl2', { alpha: false, antialias: false });
    if (!gl) { this.coreHoleGL = null; return null; }
    const vsSrc = `#version 300 es
      in vec2 aPos;
      out vec2 vUv;
      void main() { vUv = aPos * 0.5 + 0.5; gl_Position = vec4(aPos, 0.0, 1.0); }`;
    const fsSrc = `#version 300 es
      precision highp float;
      uniform float uTime, uYaw, uPitch;
      in vec2 vUv;
      out vec4 fragColor;
      const float M = 1.0, R_S = 2.0, R_IN = 3.0, R_OUT = 16.5, R_B = 19.0;
      float hash12(vec2 p) { vec3 p3 = fract(vec3(p.xyx) * 0.1031); p3 += dot(p3, p3.yzx + 33.33); return fract((p3.x + p3.y) * p3.z); }
      float noise2(vec2 p) {
        vec2 i = floor(p), f = fract(p), u = f * f * (3.0 - 2.0 * f);
        return mix(mix(hash12(i), hash12(i + vec2(1,0)), u.x), mix(hash12(i + vec2(0,1)), hash12(i + vec2(1,1)), u.x), u.y);
      }
      float fbm2(vec2 p) {
        float v = 0.0, a = 0.5; mat2 rot = mat2(0.8, 0.6, -0.6, 0.8);
        for (int i = 0; i < 5; i++) { v += a * noise2(p); p = rot * p * 2.03; a *= 0.5; }
        return v;
      }
      mat3 rotX(float a) { float c = cos(a), s = sin(a); return mat3(1,0,0, 0,c,-s, 0,s,c); }
      mat3 rotY(float a) { float c = cos(a), s = sin(a); return mat3(c,0,s, 0,1,0, -s,0,c); }
      mat3 rotZ(float a) { float c = cos(a), s = sin(a); return mat3(c,-s,0, s,c,0, 0,0,1); }
      vec4 sampleDisk(vec3 p, vec3 rd, out float sigRho) {
        sigRho = 0.0;
        float r = length(p.xz);
        if (r < R_IN || r > R_OUT) return vec4(0.0);
        float H = 0.014 * r + 0.015;
        if (abs(p.y) > 3.8 * H) return vec4(0.0);
        float vert = exp(-(p.y * p.y) / (2.0 * H * H));
        float env = smoothstep(R_IN, R_IN + 0.35, r) * pow(smoothstep(R_OUT, R_IN + 1.5, r), 2.1);
        if (env <= 0.001) return vec4(0.0);
        float omega = 7.8 / pow(r, 1.35);
        float period = 64.0;
        float ph0 = fract(uTime / period), ph1 = fract(ph0 + 0.5), blend = abs(ph0 * 2.0 - 1.0);
        float phi = atan(p.z, p.x), spiral = 3.4 * log(r);
        float a0 = phi - omega * (ph0 * period) + spiral, a1 = phi - omega * (ph1 * period) + spiral;
        vec2 sc0 = vec2(cos(a0), sin(a0)), sc1 = vec2(cos(a1), sin(a1));
        float rf0 = r * 5.6 + fbm2(sc0 * 2.6 + r * 0.45) * 2.4, rf1 = r * 5.6 + fbm2(sc1 * 2.6 + r * 0.45) * 2.4;
        float strands = pow(mix(0.5 + 0.5 * sin(rf0 * 2.8), 0.5 + 0.5 * sin(rf1 * 2.8), blend), 1.85);
        float turb = mix(fbm2(vec2(r * 3.0, 0.0) + sc0 * (2.0 + 0.38 * r)), fbm2(vec2(r * 3.0, 0.0) + sc1 * (2.0 + 0.38 * r)), blend);
        float embers = pow(smoothstep(0.54, 0.90, turb), 2.4) * strands;
        float density = (0.18 + 0.82 * strands) * smoothstep(0.24, 0.86, turb) * vert * env;
        if (density < 0.001) return vec4(0.0);
        sigRho = mix(3.2, 0.85, smoothstep(R_IN, R_OUT, r)) * density;
        float grav = sqrt(max(0.05, 1.0 - R_S / r));
        float beta = clamp(sqrt(M / max(0.1, r - R_S)), 0.0, 0.72);
        float gamma = inversesqrt(1.0 - beta * beta);
        float cosTh = dot(normalize(vec3(-p.z, 0.0, p.x)), -rd);
        float g = grav / (gamma * max(0.25, 1.0 - beta * cosTh));
        float beam = pow(clamp(g, 0.25, 2.2), 2.6);
        float t = clamp((r - R_IN) / (R_OUT - R_IN), 0.0, 1.0);
        float tShifted = clamp(t - (g - 0.85) * 0.22, 0.0, 1.0);
        vec3 col = mix(vec3(1.0, 0.96, 0.88), vec3(1.0, 0.72, 0.30), smoothstep(0.0, 0.20, tShifted));
        col = mix(col, vec3(0.86, 0.36, 0.08), smoothstep(0.20, 0.58, tShifted));
        col = mix(col, vec3(0.32, 0.09, 0.02), smoothstep(0.58, 1.0, tShifted));
        float heat = (1.0 - t) * 1.5 + embers * 2.2;
        return vec4(col * density * beam * (0.85 + 1.5 * heat), 1.0);
      }
      vec3 accel(vec3 x, float h2) { float r = length(x), r2 = r * r; return -3.0 * M * h2 * x / max(r2 * r2 * r, 1e-6); }
      void main() {
        vec2 uv = (vUv * 2.0 - 1.0);
        float r2d = length(uv);
        if (r2d > 1.0) { fragColor = vec4(0.0, 0.0, 0.0, 1.0); return; }
        mat3 camRot = rotZ(0.26) * rotY(-uYaw) * rotX(-(uPitch * 0.62 - 0.03));
        float camDist = 56.0;
        vec3 ro = camRot * vec3(0.0, 0.0, -camDist);
        vec3 rd = normalize(camRot * vec3(uv * 16.5, camDist));
        float bDot = dot(ro, rd), cVal = dot(ro, ro) - R_B * R_B, disc = bDot * bDot - cVal;
        vec3 accumCol = vec3(0.0);
        float T = 1.0;
        bool absorbed = false;
        float minR = 1e6;
        if (disc >= 0.0) {
          float tEntry = max(0.0, -bDot - sqrt(disc));
          vec3 pos = ro + rd * tEntry, vel = rd;
          vec3 hVec = cross(pos, vel); float h2 = dot(hVec, hVec);
          for (int i = 0; i < 160; i++) {
            float r = length(pos); minR = min(minR, r);
            if (r < R_S * 1.01) { absorbed = true; break; }
            if (r > R_B + 2.0 && dot(pos, vel) > 0.0) break;
            float dl = clamp(0.052 * r, 0.013, 1.3), H = 0.014 * r + 0.015;
            if (abs(pos.y) < 4.0 * H && r >= R_IN - 0.4 && r <= R_OUT + 0.4) dl = min(dl, max(0.012, 0.16 * H));
            vec3 k1x = vel, k1v = accel(pos, h2);
            vec3 p2 = pos + 0.5 * dl * k1x, v2 = normalize(vel + 0.5 * dl * k1v), k2v = accel(p2, h2);
            vec3 p3 = pos + 0.5 * dl * v2, v3 = normalize(vel + 0.5 * dl * k2v), k3v = accel(p3, h2);
            vec3 p4 = pos + dl * v3, v4 = normalize(vel + dl * k3v), k4v = accel(p4, h2);
            vec3 nextPos = pos + (dl / 6.0) * (k1x + 2.0 * v2 + 2.0 * v3 + v4);
            vec3 nextVel = normalize(vel + (dl / 6.0) * (k1v + 2.0 * k2v + 2.0 * k3v + k4v));
            vec3 midPos = 0.5 * (pos + nextPos); float midR = length(midPos);
            if (midR >= R_IN && midR <= R_OUT && abs(midPos.y) < 3.8 * (0.014 * midR + 0.015)) {
              float sigRho = 0.0; vec4 d = sampleDisk(midPos, nextVel, sigRho);
              if (sigRho > 0.0) { accumCol += T * d.rgb * dl; T *= exp(-sigRho * dl); if (T < 0.01) break; }
            }
            pos = nextPos; vel = nextVel;
          }
        }
        if (!absorbed) {
          float pr = exp(-pow((minR - 2.62) * 6.2, 2.0));
          float asym = 0.72 + 0.45 * clamp(-uv.x * 1.8, -0.5, 0.8);
          accumCol += T * vec3(1.0, 0.96, 0.86) * pr * asym * 2.4;
        }
        accumCol *= smoothstep(1.0, 0.78, r2d);
        vec3 mapped = clamp((accumCol * (2.51 * accumCol + 0.03)) / (accumCol * (2.43 * accumCol + 0.59) + 0.14), 0.0, 1.0);
        mapped = pow(mapped, vec3(1.0 / 2.2));
        fragColor = vec4(mapped, 1.0);
      }`;
    const comp = (tp, src) => { const s = gl.createShader(tp); gl.shaderSource(s, src); gl.compileShader(s); return gl.getShaderParameter(s, gl.COMPILE_STATUS) ? s : null; };
    const vs = comp(gl.VERTEX_SHADER, vsSrc), fs = comp(gl.FRAGMENT_SHADER, fsSrc);
    if (!vs || !fs) { this.coreHoleGL = null; return null; }
    const prog = gl.createProgram(); gl.attachShader(prog, vs); gl.attachShader(prog, fs); gl.linkProgram(prog);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) { this.coreHoleGL = null; return null; }
    const buf = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1,-1, 1,-1, -1,1, 1,1]), gl.STATIC_DRAW);
    this.coreHoleGL = {
      cv, gl, prog, buf,
      aPos: gl.getAttribLocation(prog, 'aPos'),
      uTime: gl.getUniformLocation(prog, 'uTime'),
      uYaw: gl.getUniformLocation(prog, 'uYaw'),
      uPitch: gl.getUniformLocation(prog, 'uPitch'),
    };
    return this.coreHoleGL;
  }
  drawCoreBlackHole(cx, cy, rPx, tMs, globeColor, breathe, beat) {
    const ctx = this.ctx, W = this.W, H = this.H;
    const drawR = Math.max(76, rPx * 5.0 * (1 + 0.06 * beat));
    if (cx + drawR < 0 || cy + drawR < 0 || cx - drawR > W || cy - drawR > H) return;
    const G = this.initCoreHoleGL();
    if (G) {
      const { cv, gl, prog, buf, aPos, uTime, uYaw, uPitch } = G;
      gl.viewport(0, 0, cv.width, cv.height);
      gl.clearColor(0, 0, 0, 1);
      gl.clear(gl.COLOR_BUFFER_BIT);
      gl.useProgram(prog);
      gl.bindBuffer(gl.ARRAY_BUFFER, buf);
      gl.enableVertexAttribArray(aPos);
      gl.vertexAttribPointer(aPos, 2, gl.FLOAT, false, 0, 0);
      gl.uniform1f(uTime, tMs * 0.0026);
      gl.uniform1f(uYaw, this.yaw || 0);
      gl.uniform1f(uPitch, this.pitch || 0);
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
      const shadowR = drawR * 0.155;
      ctx.save();
      const sg = ctx.createRadialGradient(cx, cy, shadowR * 0.85, cx, cy, shadowR * 1.15);
      sg.addColorStop(0, 'rgba(2, 2, 4, 1)');
      sg.addColorStop(0.75, 'rgba(2, 2, 4, 0.96)');
      sg.addColorStop(1, 'rgba(2, 2, 4, 0)');
      ctx.fillStyle = sg;
      ctx.beginPath();
      ctx.arc(cx, cy, shadowR * 1.15, 0, TAU);
      ctx.fill();
      ctx.globalCompositeOperation = 'lighter';
      ctx.globalAlpha = Math.min(1, 0.98 * breathe);
      ctx.drawImage(cv, cx - drawR, cy - drawR, drawR * 2, drawR * 2);
      ctx.restore();
      return;
    }
    const rs = Math.max(12, Math.round(rPx * 0.55));
    if (!this.coreHole2D || this.coreHole2D.rs !== rs) this.coreHole2D = { rs, ds: this.discSprites(rs) };
    const ds = this.coreHole2D.ds;
    ctx.drawImage(ds.back, cx - ds.D, cy - ds.D);
    ctx.drawImage(ds.ring, cx - ds.rz, cy - ds.rz);
    ctx.drawImage(ds.front, cx - ds.D, cy - ds.D);
  }
  drawSpots(p, rs, te, ha = 1) {
    const ctx = this.ctx, t = performance.now(), sq = HOLE_SQ, tilt = HOLE_TILT, ct = Math.cos(tilt), st = Math.sin(tilt);
    if (!this.spots || this.spots.rs !== rs) {
      const rnd = rng(9173 + rs), list = [];
      for (let i = 0; i < 22; i++) { const rr = rs * (1.3 + 3.1 * rnd() ** 1.25); list.push({ rr, th: rnd() * TAU, w: (0.0011 * (1.3 * rs / rr) ** 1.5) * (14 / Math.max(14, rs)) ** 0.5, a: 0.2 + 0.3 * rnd(), s: 0.5 + 0.5 * rnd() }); }
      this.spots = { rs, list, glow: this.dotGlow('#ffe6b8') };
    }
    const glow = this.dotGlow('#ffe6b8');
    ctx.globalCompositeOperation = 'lighter';
    for (const s of this.spots.list) {
      const th = s.th - s.w * t, lx = Math.cos(th) * s.rr, ly = Math.sin(th) * s.rr * sq;
      const x = p.x + lx * ct - ly * st, y = p.y + lx * st + ly * ct, dop = 0.55 + 0.45 * (-Math.cos(th));
      const sz = Math.max(2, 0.34 * rs * s.s) * (ly > 0 ? 1 : 0.8), al = s.a * dop * (0.8 + 0.2 * Math.sin(t / 900 + s.th * 7)) * (HOLE_DIM + 0.2) * ha;
      const tk = te && ly < 0 ? te * smooth01(-Math.sin(th) / 0.6) : 0;
      if (tk < 0.02 * rs) {
        if (!te && ly < 0 && Math.abs(lx) < rs * 1.05) continue;
        ctx.globalAlpha = al; ctx.drawImage(glow, x - sz, y - sz, sz * 2, sz * 2);
        continue;
      }
      const ox = x - p.x, oy = y - p.y, b = Math.max(0.05 * rs, Math.hypot(ox, oy)), ang = Math.atan2(oy, ox), q = Math.sqrt(b * b + 4 * tk * tk);
      for (const sg of [1, -1]) {
        const r = (b + sg * q) / 2, ar = Math.abs(r);
        if (ar < 0.8 * rs) continue;
        const shade = ar < 1.06 * rs ? smooth01((ar - 0.8 * rs) / (0.26 * rs)) : 1;
        const tan = Math.min(6, ar / b), rad = Math.max(0.15, (1 + (sg * b) / q) / 2), n = Math.max(1, Math.ceil(tan / 1.5));
        const base = r < 0 ? ang + Math.PI : ang, half = (sz * tan) / ar, seg = ((sz * tan) / n) * 1.35;
        ctx.globalAlpha = al * shade * (n > 1 ? 0.8 : 1);
        for (let k = 0; k < n; k++) {
          const a2 = base + (n === 1 ? 0 : (-1 + (2 * k) / (n - 1)) * half * 0.75);
          ctx.translate(p.x + Math.cos(a2) * ar, p.y + Math.sin(a2) * ar); ctx.rotate(a2);
          ctx.drawImage(glow, -sz * rad, -seg, 2 * sz * rad, 2 * seg);
          ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
        }
      }
    }
    ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over';
  }
  discSprites(rs) {
    const ro = HOLE_RO * rs, sq = HOLE_SQ, D = Math.ceil(1.2 * ro + 10), S = 2 * D, tilt = HOLE_TILT, r0 = 1.1 * rs;
    const sd = Math.floor(hash(`hole${this.app.vault.getName()}`) * 1e6) + Math.round(rs) * 7, ct = Math.cos(tilt), st = Math.sin(tilt);
    const lut = (stops) => {
      const out = new Float32Array(256 * 4);
      for (let i = 0; i < 256; i++) {
        const q = i / 255; let j = 1; while (j < stops.length - 1 && q > stops[j][0]) j++;
        const a = stops[j - 1], b = stops[j], k = Math.max(0, Math.min(1, (q - a[0]) / (b[0] - a[0])));
        for (let c = 0; c < 4; c++) out[i * 4 + c] = a[c + 1] + (b[c + 1] - a[c + 1]) * k;
      }
      return out;
    };
    const band = lut([[0, 170, 200, 255, 0], [0.012, 200, 220, 255, 0.5], [0.05, 255, 244, 222, 0.78], [0.13, 255, 218, 152, 0.72], [0.3, 244, 172, 92, 0.5], [0.58, 200, 122, 66, 0.25], [1, 126, 78, 50, 0]]);
    const make = (top) => {
      const cv = document.createElement('canvas'); cv.width = cv.height = S;
      const tc = document.createElement('canvas'); tc.width = tc.height = S;
      const g = tc.getContext('2d'), img = g.createImageData(S, S), px = img.data, R = rng(sd + 9);
      for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
        const X = x + 0.5 - D, Y = y + 0.5 - D, u = X * ct + Y * st, yr = -X * st + Y * ct;
        const k = smooth01((yr + 1.5) / 3), wt = top ? 1 - k : k;
        if (wt <= 0 || Math.abs(yr) > sq * (1.2 * ro + 0.9 * rs) + 1) continue;
        const v = (yr - sq * rs * 0.9 * (2 * fbm(u / (2 * rs) + 11, 3.7, sd) - 1)) / sq, r = Math.hypot(u, v);
        if (r > 1.2 * ro) continue;
        const th = Math.atan2(v, u), c = Math.cos(th), s = Math.sin(th);
        const eIn = r0 * (1 + 0.06 * (2 * noise2(2.3 * c + 40, 2.3 * s + 40, sd + 1) - 1)), eOut = ro * (0.78 + 0.42 * noise2(1.7 * c + 80, 1.7 * s + 80, sd + 2));
        if (r <= eIn || r >= eOut) continue;
        const q = (r - eIn) / (eOut - eIn), ph = th - 1.6 * q, cs = Math.cos(ph), sn = Math.sin(ph);
        const lane = 0.6 * noise2(2 * cs + 17 + 24 * q, 2 * sn + 29, sd + 3) + 0.4 * noise2(1.4 * cs + 71 + 8 * q, 1.4 * sn + 5, sd + 4);
        const clump = noise2(1.5 * c + 3 + 1.2 * q, 1.5 * s + 9, sd + 5);
        const m = (0.28 + 1.05 * smooth01((lane - 0.22) / 0.5)) * (0.45 + 1.2 * smooth01((clump - 0.2) / 0.55)) * (0.86 + 0.28 * R());
        const t = Math.max(0, Math.min(1, (u / ro + 1) / 2)), dop = t < 0.5 ? 1 - 0.3 * t : 0.85 - 0.7 * (t - 0.5);
        const li = Math.min(255, Math.floor(q * 255)) * 4, hot = Math.min(0.55, Math.max(0, (m - 1.1) * 0.5)), i = (y * S + x) * 4;
        px[i] = band[li] + (255 - band[li]) * hot; px[i + 1] = band[li + 1] + (246 - band[li + 1]) * hot; px[i + 2] = band[li + 2] + (225 - band[li + 2]) * hot;
        px[i + 3] = 255 * Math.min(1, band[li + 3] * m * dop * wt * HOLE_DIM);
      }
      g.putImageData(img, 0, 0);
      const cg = cv.getContext('2d'); cg.filter = `blur(${Math.max(0.8, rs / 18).toFixed(1)}px)`; cg.drawImage(tc, 0, 0);
      return cv;
    };
    const back = make(true), part = (lensed) => {
      const cv = document.createElement('canvas'); cv.width = cv.height = S;
      const g = cv.getContext('2d'); g.drawImage(back, 0, 0);
      g.globalCompositeOperation = 'destination-in'; g.translate(D, D); g.rotate(tilt);
      const lg = g.createLinearGradient(-ro, 0, ro, 0);
      for (let i = 0; i <= 64; i++) { const w = Math.exp(-((((i / 32 - 1) * ro) / (2.2 * rs)) ** 2)); lg.addColorStop(i / 64, `rgba(0,0,0,${(lensed ? w : 1 - w).toFixed(3)})`); }
      g.fillStyle = lg; g.fillRect(-2 * D, -2 * D, 4 * D, 4 * D);
      return cv;
    };
    const rz = Math.ceil(2.6 * rs) + 4, ring = document.createElement('canvas'); ring.width = ring.height = 2 * rz;
    {
      const tc = document.createElement('canvas'); tc.width = tc.height = 2 * rz;
      const g = tc.getContext('2d'), img = g.createImageData(2 * rz, 2 * rz), px = img.data, A = 0.9, B = 2.5;
      const rl = lut([[0, 150, 170, 230, 0], [(1 - A) / (B - A), 170, 190, 245, 0.45], [(1.07 - A) / (B - A), 205, 215, 255, 0.7], [(1.17 - A) / (B - A), 250, 240, 220, 0.78],
        [(1.28 - A) / (B - A), 255, 214, 150, 0.74], [(1.48 - A) / (B - A), 246, 170, 92, 0.46], [(1.85 - A) / (B - A), 200, 120, 60, 0.17], [1, 130, 80, 50, 0]]);
      for (let y = 0; y < 2 * rz; y++) for (let x = 0; x < 2 * rz; x++) {
        const X = x + 0.5 - rz, Y = y + 0.5 - rz, r = Math.hypot(X, Y) / rs;
        if (r > B + 0.15) continue;
        const th = Math.atan2(Y, X), c = Math.cos(th), s = Math.sin(th);
        const rr = r - 0.08 * (2 * noise2(3.1 * c + 50, 3.1 * s + 50, sd + 6) - 1) * smooth01((r - 1.1) / 0.5);
        if (rr <= A || rr >= B) continue;
        const arc = 0.2 + 1.3 * smooth01((noise2(1.25 * c + 7, 1.25 * s + 7, sd + 7) - 0.15) / 0.6);
        const strk = 0.55 + 0.9 * noise2(2.5 * c + 33 + 22 * rr, 2.5 * s + 11, sd + 8);
        const li = Math.min(255, Math.floor(((rr - A) / (B - A)) * 255)) * 4, i = (y * 2 * rz + x) * 4;
        px[i] = rl[li]; px[i + 1] = rl[li + 1]; px[i + 2] = rl[li + 2];
        px[i + 3] = 255 * Math.min(1, rl[li + 3] * 0.85 * HOLE_DIM * arc * strk * (0.84 + 0.16 * Math.cos(th - 3.93)));
      }
      g.putImageData(img, 0, 0);
      const rc = ring.getContext('2d'); rc.filter = `blur(${Math.max(0.7, rs / 26).toFixed(1)}px)`; rc.drawImage(tc, 0, 0); rc.filter = 'none';
      const sg = rc.createRadialGradient(rz, rz, 0, rz, rz, 1.04 * rs);
      sg.addColorStop(0, 'rgba(2,2,3,1)'); sg.addColorStop(0.95, 'rgba(2,2,3,1)'); sg.addColorStop(1, 'rgba(2,2,3,0)');
      rc.globalCompositeOperation = 'destination-over'; rc.fillStyle = sg; rc.fillRect(0, 0, 2 * rz, 2 * rz);
      rc.globalCompositeOperation = 'source-over';
    }
    return { back, backL: part(true), backF: part(false), front: make(false), ring, rz, D };
  }
  drawHoles(at) {
    const W = this.W, H = this.H, pnow = performance.now(), ctx = this.ctx;
    this.holes = [];
    this.holeReady = true;
    const hOn = !!settingOf(this.plugin.settings, 'blackHole'), hk = this.tgl('blackHole', hOn);
    if (hk <= 0.002) { this.visitor = null; this.holeJob = null; return; }
    const c = this.holeAt();
    if (c) {
      const rs = holeSize(this.graveyard.length), p = at(c.x, c.y), pull = holePull(this.graveyard.length), HS = this.holeSprite;
      if (!HS || HS.rs !== rs || HS.sky !== this.sky) {
        let J = this.holeJob;
        if (!J || J.rs !== rs || J.sky !== this.sky) {
          const ds = this.discSprites(rs);
          J = this.holeJob = { rs, sky: this.sky, ds, it: this.lensGen(c.x, c.y, rs, GRAVE_TE, GRAVE_R, { c: ds.backL, D: ds.D }) };
        }
        const t0 = performance.now(), ms = this.opening() ? this.heldLeft(t0) : 3;
        let r = { done: false };
        if (J.rest > 0) J.rest--;
        else do { r = J.it.next(); if (r.value === 'rest') { J.rest = 4; break; } } while (!r.done && performance.now() - t0 < ms);
        if (r.done) {
          const ds = J.ds; this.holeJob = null;
          this.holeSprite = { ...r.value, front: ds.front, backF: ds.backF, ring: ds.ring, rz: ds.rz, D: ds.D, rs, te: GRAVE_TE * rs, sky: J.sky };
        } else this.holeReady = false;
      }
      if (p && this.holeSprite) this.drawHole(this.holeSprite, p, hk);
      this.holes.push({ x: p ? p.x : -9999, y: p ? p.y : -9999, sx: c.x, sy: c.y, rs, te: LENS_TE * pull * hk, core: hk > 0.5 });
    }
    const wall = Date.now(), visitKey = `${KEY}-visitor:${this.app.vault.getName()}`;
    const nextVisit = () => wall + VISIT_GAP + Math.random() * VISIT_SPREAD;
    if (!this.nextVisitor) {
      let due = 0; try { due = +window.localStorage.getItem(visitKey) || 0; } catch {   }
      if (!due) { due = nextVisit(); try { window.localStorage.setItem(visitKey, String(due)); } catch {   } }
      this.nextVisitor = due > wall ? due : wall + 300000 + Math.random() * 3300000;
    }
    if (!this.visitor && hOn && wall > this.nextVisitor) {
      this.visitor = this.newVisitor(80000); this.nextVisitor = nextVisit();
      try { window.localStorage.setItem(visitKey, String(this.nextVisitor)); } catch {   }
    }
    const v = this.visitor;
    if (v) {
      const k = (pnow - v.t0) / v.dur;
      if (k >= 1) this.visitor = null;
      else {
        const F = this.sky, sx = (((v.x0 + (v.x1 - v.x0) * k) % F.width) + F.width) % F.width, sy = v.y0 + (v.y1 - v.y0) * k;
        const p = at(sx, sy), alpha = Math.min(1, k / 0.1, (1 - k) / 0.1) * hk;
        if (p) { this.visitorAt = { x: p.x, y: p.y, rs: v.rs, te: LENS_TE * v.rs, alpha }; this.holes.push({ x: p.x, y: p.y, sx, sy, rs: v.rs, te: LENS_TE * v.rs * alpha }); }
      }
    }
  }
  drawVisitor() {
    const L = this.visitorAt; this.visitorAt = null;
    if (!L || L.alpha <= 0) return;
    const d = this.dpr || 1, cw = this.canvas.width, ch = this.canvas.height, cx = L.x * d, cy = L.y * d;
    const R = LENS_R * L.te * d, te2 = (L.te * d) ** 2, rs = L.rs * d, a = L.alpha;
    const x0 = Math.max(0, Math.floor(cx - R)), y0 = Math.max(0, Math.floor(cy - R)), w = Math.min(cw, Math.ceil(cx + R)) - x0, h = Math.min(ch, Math.ceil(cy + R)) - y0;
    if (w < 2 || h < 2) return;
    const sc = this.lensCv || (this.lensCv = document.createElement('canvas')), sg = this.lensG || (this.lensG = sc.getContext('2d', { willReadFrequently: true }));
    if (sc.width < w || sc.height < h) { sc.width = Math.max(sc.width, w); sc.height = Math.max(sc.height, h); }
    sg.clearRect(0, 0, w, h); sg.drawImage(this.canvas, x0, y0, w, h, 0, 0, w, h);
    const img = sg.getImageData(0, 0, w, h), px = img.data, src = new Uint8ClampedArray(px);
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      const dx = x0 + x + 0.5 - cx, dy = y0 + y + 0.5 - cy, r = Math.hypot(dx, dy), i = (y * w + x) * 4;
      if (r > R) continue;
      if (r < 0.8 * rs) { const s = 1 - a; px[i] *= s; px[i + 1] *= s; px[i + 2] *= s; continue; }
      const wk = r > 0.55 * R ? 1 - smooth01((r - 0.55 * R) / (0.45 * R)) : 1;
      const b = r - (te2 / r) * wk, fx = cx + (dx / r) * b - x0 - 0.5, fy = cy + (dy / r) * b - y0 - 0.5, xi = Math.floor(fx), yi = Math.floor(fy);
      if (xi < 0 || yi < 0 || xi >= w - 1 || yi >= h - 1) continue;
      const tx = fx - xi, ty = fy - yi, j = (yi * w + xi) * 4, k = a;
      const w00 = (1 - tx) * (1 - ty), w10 = tx * (1 - ty), w01 = (1 - tx) * ty, w11 = tx * ty;
      const s = r < 1.06 * rs ? 1 - a * smooth01((1.06 * rs - r) / (0.26 * rs)) : 1;
      for (let c = 0; c < 3; c++) px[i + c] = (src[i + c] * (1 - k) + (src[j + c] * w00 + src[j + 4 + c] * w10 + src[j + w * 4 + c] * w01 + src[j + w * 4 + 4 + c] * w11) * k) * s;
    }
    sg.putImageData(img, 0, 0);
    const vc = this.ctx; vc.save(); vc.setTransform(1, 0, 0, 1, 0, 0); vc.globalAlpha = 1; vc.globalCompositeOperation = 'source-over';
    vc.drawImage(sc, 0, 0, w, h, x0, y0, w, h); vc.restore();
  }
  newVisitor(dur) {
    const W = this.W, H = this.H, F = this.sky, left = Math.random() < 0.5;
    const toSky = (x, y) => ({ x: x - (this.skyOx || 0), y: y - (this.skyOy || 0) });
    const a = toSky(left ? -80 : W + 80, H * (0.15 + Math.random() * 0.7)), b = toSky(left ? W + 80 : -80, H * (0.15 + Math.random() * 0.7));
    return { t0: performance.now(), dur, x0: a.x, y0: a.y, x1: b.x, y1: b.y, rs: 4 + Math.random() * 2.5, sprite: null, F };
  }
  newNova(sx, sy, demo, pair) {
    if (pair && pair.n && pair.n.kind) {
      const n = this.newNova(sx, sy, demo, true), P = pair.n;
      n.kind = P.kind; n.hues = (P.hues || n.hues).slice().reverse(); n.hue = P.hue || n.hue;
      n.rot = Math.atan2(pair.y - sy, pair.x - sx) - rng(n.seed)() * TAU; n.scale = (P.scale || 1) * (0.72 + 0.18 * Math.random());
      return n;
    }
    const F = this.sky, cols = [C.salmon, C.sky, C.lilac, C.mint, C.sand], i = Math.floor(Math.random() * cols.length), j = (i + 1 + Math.floor(Math.random() * (cols.length - 1))) % cols.length;
    const KINDS = ['crab', 'kepler', 'veil', 'blaze'], bagKey = `${KEY}-novabag:${this.app.vault.getName()}`;
    let kind;
    if (demo || pair) kind = KINDS[Math.floor(Math.random() * KINDS.length)];
    else {
      let bag = this.novaBag;
      if (!Array.isArray(bag)) try { bag = JSON.parse(window.localStorage.getItem(bagKey)); } catch {   }
      if (!Array.isArray(bag) || !bag.length || !bag.every((k) => KINDS.includes(k))) { bag = KINDS.slice(); for (let i = KINDS.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [bag[i], bag[j]] = [bag[j], bag[i]]; } }
      kind = bag.pop(); this.novaBag = bag;
      try { window.localStorage.setItem(bagKey, JSON.stringify(bag)); } catch {   }
    }
    const scale = (kind === 'veil' ? 0.55 + 0.15 * Math.random() : kind === 'blaze' ? 0.55 + 0.2 * Math.random() : Math.random() < 0.35 ? 0.85 + 0.15 * Math.random() : 0.4 + 0.3 * Math.random()) * NOVA_SHRINK;
    return { u: ((((sx - this.skyOx) % F.width) + F.width) % F.width) / F.width, v: (sy - this.skyOy) / F.height, born: Date.now(), seed: Math.floor(Math.random() * 1e9), hue: Math.random() < 0.5 ? C.sky : C.sand, hues: [cols[i], cols[j]], rot: Math.random() * TAU, kind, scale, shrunk: 1, demo };
  }
  loadNovas() {
    try {
      const v = JSON.parse(window.localStorage.getItem(`${KEY}-novas:${this.app.vault.getName()}`));
      this.novas = Array.isArray(v) ? v.filter((n) => Date.now() - n.born < NEBULA_MS && Number.isFinite(n.u) && Number.isFinite(n.v) && n.kind !== 'ring') : [];
      for (const n of this.novas) if (n.kind === 'veil' && n.scale > 1) n.scale *= 0.45;
      for (const n of this.novas) if (n.kind === 'blaze' && n.scale > 0.8) n.scale *= 0.58;
      for (const n of this.novas) if (!n.shrunk) { n.scale = (n.scale || 1) * NOVA_SHRINK; n.shrunk = 1; }
    } catch { this.novas = []; }
    try {
      const now = Date.now(), d = JSON.parse(window.localStorage.getItem(`${KEY}-dust:${this.app.vault.getName()}`)), v = JSON.parse(window.localStorage.getItem(`${KEY}-novas:${this.app.vault.getName()}`));
      this.remnants = Array.isArray(d) ? d.filter((r) => Number.isFinite(r.u) && Number.isFinite(r.v) && now - r.end < DUST_MS) : [];
      if (Array.isArray(v)) for (const n of v) {
        const end = n.born + NEBULA_MS;
        if (now >= end && now - end < DUST_MS && Number.isFinite(n.u) && Number.isFinite(n.v) && !this.remnants.some((r) => r.seed === n.seed)) this.remnants.push({ u: n.u, v: n.v, end, seed: n.seed, hues: n.hues, scale: n.scale || 1 });
      }
    } catch { this.remnants = []; }
  }
  saveNovas() {
    const keep = this.novas.filter((n) => !n.demo).map(({ u, v, born, seed, hue, hues, rot, kind, scale, shrunk }) => ({ u, v, born, seed, hue, hues, rot, kind, scale, shrunk }));
    try { window.localStorage.setItem(`${KEY}-novas:${this.app.vault.getName()}`, JSON.stringify(keep)); } catch {   }
  }
  saveDust() {
    const now = Date.now();
    this.remnants = this.remnants.filter((r) => r.end && now - r.end < DUST_MS);
    try { window.localStorage.setItem(`${KEY}-dust:${this.app.vault.getName()}`, JSON.stringify(this.remnants)); } catch {   }
  }
  drawDust(ox, oy, TW, TH, now) {
    const list = [], half = NEBULA_MS / 2, W = this.W;
    for (const n of this.novas) if (!n.demo && now - n.born > half) list.push({ r: n, end: n.born + NEBULA_MS });
    for (const r of this.remnants) if (r.seed && now - r.end < DUST_MS) list.push({ r, end: r.end });
    if (!list.length) return;
    list.sort((a, b) => b.end - a.end);
    const ctx = this.ctx;
    ctx.save(); ctx.globalCompositeOperation = 'lighter';
    for (let i = 0; i < list.length; i++) {
      const { r, end } = list[i], t = now - end;
      let a = DUST_A * (t < 0 ? smooth01(1 + t / half) : (1 - t / DUST_MS) ** 2);
      if (i >= DUST_MAX) a *= 1 - smooth01((now - (list[i - DUST_MAX].end - half)) / half);
      if (a < 0.002) continue;
      const size = 180 * (r.scale || 1) * (1 + (0.3 * Math.max(0, t)) / DUST_MS);
      let x = r.u * TW + ox; x -= Math.round((x - W / 2) / TW) * TW;
      const y = r.v * TH + oy;
      if (x + size < 0 || x - size > W) continue;
      ctx.globalAlpha = a * (this.nvA === undefined ? 1 : this.nvA); ctx.drawImage(this.dustSprite(r), x - size, y - size, size * 2, size * 2);
    }
    ctx.restore();
  }
  dustSprite(r) {
    const cache = this.dustImgs || (this.dustImgs = new Map());
    let c = cache.get(r.seed);
    if (c) return c;
    if (cache.size > 12) cache.clear();
    c = document.createElement('canvas'); c.width = c.height = 64;
    const g = c.getContext('2d'), R = rng((r.seed || 1) + 404), hues = r.hues || [C.sand, C.sky];
    g.globalCompositeOperation = 'lighter';
    for (let i = 0; i < 7; i++) {
      const ang = R() * TAU, d = 10 * Math.sqrt(R()), x = 32 + Math.cos(ang) * d, y = 32 + Math.sin(ang) * d, rr = 9 + 11 * R();
      const col = mixHex(hues[i % 2] || C.sand, '#a89f8f', 0.45), gr = g.createRadialGradient(x, y, 0, x, y, rr);
      gr.addColorStop(0, rgba(col, 0.35)); gr.addColorStop(0.5, rgba(col, 0.15)); gr.addColorStop(1, rgba(col, 0));
      g.fillStyle = gr; g.fillRect(0, 0, 64, 64);
    }
    cache.set(r.seed, c);
    return c;
  }
  firstLine(f) {
    const c = this.lines || (this.lines = new Map()), e = c.get(f.path), m = f.stat.mtime;
    if (!e || e.mtime !== m) {
      c.set(f.path, { mtime: m, text: e ? e.text : null });
      const name = f.basename || f.path.replace(/^.*\//, '').replace(/\.md$/i, '');
      this.app.vault.cachedRead(f).then((s) => c.set(f.path, { mtime: m, text: firstLineOf(s, name) }), () => {});
    }
    return c.get(f.path).text;
  }
  nebulaSprite(n) {
    if (n.sprite) return n.sprite;
    const veil = n.kind === 'veil', blaze = n.kind === 'blaze', S = veil || blaze ? 320 : 220, m = S / 2, c = document.createElement('canvas'); c.width = c.height = S;
    const g = c.getContext('2d'), im = g.createImageData(S, S), px = im.data, sd = n.seed % 997, face = rng(n.seed)() * TAU;
    const SV = rng(n.seed + 131), squash = SV();
    const SH = rng(n.seed + 977), ax = SH() * TAU, axc = Math.cos(ax), axs = Math.sin(ax), thin = 1 + 0.1 * SH() * SH();
    const l2 = 0.07 * SH(), p2 = SH() * TAU, l3 = 0.05 * SH(), p3 = SH() * TAU, wa = 0.025 + 0.04 * SH();
    const f1 = 1.5 + 2.5 * SH(), f2 = 1.5 + 2.5 * SH(), q1 = SH() * TAU, q2 = SH() * TAU;
    let WX = 0, WY = 0, ef = 1;
    const bend = (x, y) => {
      let dx = (x - m) / m, dy = (y - m) / m;
      dx += wa * Math.sin(dy * f1 + q1); dy += wa * Math.sin(dx * f2 + q2);
      const u = dx * axc + dy * axs, v = (-dx * axs + dy * axc) * thin, th = Math.atan2(v, u);
      const k = 1 + l2 * (0.5 - 0.5 * Math.cos(2 * (th - p2))) + l3 * (0.5 - 0.5 * Math.cos(3 * (th - p3)));
      WX = (u * axc - v * axs) * k; WY = (u * axs + v * axc) * k;
    };
    const smooth = (e0, e1, v) => { const k = Math.max(0, Math.min(1, (v - e0) / (e1 - e0))); return k * k * (3 - 2 * k); };
    const ridge = (v, p) => Math.pow(1 - Math.min(1, Math.abs(2 * v - 1) * 1.3), p);
    const put = (i, r, gg, b, a) => { px[i] = r; px[i + 1] = gg; px[i + 2] = b; px[i + 3] = Math.min(255, a * ef); };
    const kepler = n.kind === 'kepler';
    const arcs = [];
    if (veil) {
      const Rv = rng(n.seed + 7);
      for (const [ctr, cnt] of [[face, 3], [face + Math.PI, 2], [face + Math.PI / 2 + Rv(), 1]]) for (let k = 0; k < cnt; k++) {
        const j = arcs.length, c0 = ctr + (Rv() - 0.5) * 0.9, half = (0.45 + Rv() * 0.5) * (cnt === 1 ? 0.6 : 1), r0 = 0.6 + Rv() * 0.25;
        const wander = new Float32Array(720), bright = new Float32Array(720), offs = [0, 1, 2].map(() => new Float32Array(720));
        for (let b = 0; b < 720; b++) {
          const th = (b / 720) * TAU, ca = Math.cos(th), sa = Math.sin(th);
          wander[b] = r0 + 0.07 * (fbm(ca * 2.2 + j * 7, sa * 2.2 + j * 7, sd + 60 + j * 3) - 0.5) * 2;
          bright[b] = (cnt === 1 ? 0.5 : 1) * (0.25 + 0.75 * smooth(0.35, 0.68, fbm(ca * 3.5 + j * 5, sa * 3.5 + j * 5, sd + 90 + j * 3)));
          for (let s = 0; s < 3; s++) offs[s][b] = (s - 1) * 0.016 + 0.014 * (fbm(ca * 6 + s * 3 + j, sa * 6 + j, sd + 120 + j * 9 + s * 3) - 0.5) * 2;
        }
        arcs.push({ c0, half, wander, bright, offs, red: Rv() < 0.5 });
      }
    }
    const jet = face + 1.75, jc = Math.cos(jet), js = Math.sin(jet);
    for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
      const i = (y * S + x) * 4, pr = Math.hypot(x - m, y - m) / m;
      if (pr >= 1) continue;
      ef = smooth(1, 0.875, pr); bend(x, y);
      if (veil) {
        const dx = WX, dy = WY, r = Math.hypot(dx, dy);
        if (r > 1) continue;
        if (r < 0.35) continue;
        const th = Math.atan2(dy, dx), b = Math.floor((((th + TAU) % TAU) / TAU) * 720) % 720;
        let tB = 0, tR = 0;
        for (const A of arcs) {
          const dl = Math.abs(((((th - A.c0) % TAU) + TAU + Math.PI) % TAU) - Math.PI), base = A.wander[b];
          if (dl > A.half || Math.abs(r - base) > 0.12) continue;
          const win = smooth(A.half, A.half * 0.55, dl) * A.bright[b];
          for (let s = 0; s < 3; s++) {
            const d = r - base - A.offs[s][b], v = win * (Math.exp(-((d / 0.009) ** 2)) + 0.12 * Math.exp(-((d / 0.04) ** 2)));
            if ((s === 1) !== A.red) tR += v; else tB += v;
          }
        }
        const a = tB + tR; if (a < 0.01) continue;
        const knot = 0.7 + 0.6 * fbm(x / 5 + sd, y / 5, sd + 140);
        put(i, (126 * tB + 232 * tR) / a, (206 * tB + 122 * tR) / a, (222 * tB + 112 * tR) / a, a * knot * 150 * smooth(1, 0.92, r));
      } else if (blaze) {
        const dx = WX, dy = WY, r = Math.hypot(dx, dy);
        if (r > 1) continue;
        const tb = fbm(x / 16 + sd, y / 16, sd + 40), da = Math.abs(((((Math.atan2(dy, dx) - face) % TAU) + TAU + Math.PI) % TAU) - Math.PI);
        const fan = 0.4 * Math.exp(-((da / 0.45) ** 2)) * Math.exp(-r / 0.45) * smooth(0.08, 0.3, r) * (0.2 + 1.1 * smooth(0.35, 0.75, fbm(x / 12 + 7, y / 12, sd + 47)));
        const haze = 0.34 * Math.exp(-((r / 0.5) ** 2)) * (0.5 + 0.9 * tb);
        const cloud = 0.4 * Math.pow(Math.max(0, 1 - r / 0.92), 1.1) * smooth(0.4, 0.78, tb);
        const wisp = 0.35 * ridge(fbm(x / 22 + 1.3 * tb, y / 22, sd + 44), 6) * smooth(0.95, 0.35, r) * smooth(0.06, 0.25, r);
        const al = Math.abs(dx * jc + dy * js), ac = -dx * js + dy * jc, rc = Math.hypot(al / 1.25, ac);
        const core = 0.85 * Math.exp(-((rc / 0.06) ** 2)) + 0.38 * Math.exp(-((rc / 0.16) ** 2)) + 0.14 * Math.exp(-((rc / 0.32) ** 2));
        const a = core + haze + fan + cloud + wisp;
        if (a < 0.012) continue;
        const red = smooth(0.3, 0.9, r), pink = fan + wisp;
        put(i, (250 * core + 52 * haze + 118 * cloud + (240 - 30 * red) * pink) / a, (250 * core + 70 * haze + 120 * cloud + (78 - 40 * red) * pink) / a, (255 * core + 235 * haze + 240 * cloud + (165 - 70 * red) * pink) / a, a * 160 * smooth(1, 0.7, r));
      } else if (!kepler) {
        const dx = WX, dy = WY * (1.03 + 0.12 * squash), r = Math.hypot(dx, dy);
        if (r > 1) continue;
        const ca = dx / (r || 1), sa = dy / (r || 1);
        const q = r / (0.68 + 0.06 * (fbm(ca * 1.4 + 3, sa * 1.4 + 3, sd) - 0.5) * 2);
        if (q > 1.2) continue;
        const body = 1 - smooth(0.85, 1.15, q);
        const glow = 0.5 * Math.pow(Math.max(0, 1 - q * q), 0.8) * (0.55 + 0.6 * fbm(x / 18 + sd, y / 18, sd + 3)) * body;
        const wx = x / 24 + 1.3 * fbm(x / 38 + 9, y / 38, sd + 6), wy = y / 24 + 1.3 * fbm(x / 38, y / 38 + 9, sd + 9);
        const fil = (0.85 * ridge(fbm(wx, wy, sd + 12), 6) + 0.5 * ridge(fbm(wx * 2.1 + 5, wy * 2.1, sd + 15), 8)) * (0.35 + 0.8 * smooth(0.2, 0.95, q)) * body;
        const a = glow + fil; if (a < 0.012) continue;
        const yl = smooth(0.45, 0.7, fbm(x / 26 + 50, y / 26 + 50, sd + 18));
        put(i, (150 * glow + 238 * fil) / a, (182 * glow + (112 + 90 * yl) * fil) / a, (250 * glow + (82 + 40 * yl) * fil) / a, (0.85 * glow + 1.25 * fil) * 165);
      } else {
        const dx = WX, dy = WY, r = Math.hypot(dx, dy);
        if (r > 1) continue;
        const ang = Math.atan2(dy, dx), ca = Math.cos(ang), sa = Math.sin(ang);
        const edge = 0.64 + 0.07 * (fbm(ca * 1.6 + 3, sa * 1.6 + 3, sd) - 0.5) * 2;
        const side = 0.1 + 0.9 * smooth(-0.25, 1, Math.cos(ang - face)) * (0.5 + fbm(ca * 2.4 + 7, sa * 2.4 + 7, sd + 1));
        const gaps = smooth(0.3, 0.5, fbm(ca * 3 + 13, sa * 3 + 13, sd + 2));
        const turb = fbm(x / 15 + sd, y / 15, sd + 3), knots = smooth(0.52, 0.72, fbm(x / 7 + sd, y / 7, sd + 4));
        const rim = 0.8 * Math.exp(-(((r - edge) / 0.035) ** 2)) * (0.25 + 0.75 * side) * gaps * (0.5 + 0.7 * turb);
        const inner = Math.exp(-(((r - edge + 0.09) / 0.1) ** 2)) * side * (0.25 + 0.9 * turb) * (0.4 + 1.4 * knots);
        const fill = 0.13 * smooth(edge, 0, r) * turb * turb * 2, warmA = inner + fill;
        const a = rim + warmA; if (a < 0.012) continue;
        const w = smooth(0.35, 0.65, fbm(x / 30 + 70, y / 30 + 70, sd + 6));
        put(i, (140 * rim + (226 + 14 * w) * warmA) / a, (196 * rim + (110 + 104 * w) * warmA) / a, (240 * rim + (92 + 58 * w) * warmA) / a, a * 185 * smooth(1, 0.88, r));
      }
    }
    g.putImageData(im, 0, 0);
    return (n.sprite = c);
  }
  nebulaLife(n, age) {
    const v = this.novaVar(n), g = age - (v.rise + 0.4 * v.hold), main = NEBULA_MS - DISPERSE_MS;
    const d = Math.max(0, Math.min(1, n.endAt ? (Date.now() - n.endAt) / n.endMs : (age - main) / DISPERSE_MS));
    const pre = n.endAt ? true : age > main - 40000;
    if (g <= 0) return { size: 0, a: 0, d, pre };
    const size = 140 * (n.scale || 1) * (0.35 * (1 - Math.exp(-g / 18000)) + 0.65 * (1 - Math.exp(-g / 240000)));
    return { size, a: smooth01(g / 20000) * (1 - 0.3 * smooth01(age / main)), d, pre };
  }
  nebulaPieces(n) {
    let P = n.pieces;
    if (P && P.done) return P;
    const sp = this.nebulaSprite(n), S = sp.width, m = S / 2;
    if (!P) {
      const R = rng((n.seed || 1) + 717), K = 6 + Math.floor(R() * 3), G = 4, gw = Math.ceil(S / G) + 2, cs = [];
      for (let k = 0; k < K; k++) {
        const ang = (k / K) * TAU + (R() - 0.5) * 0.8, rr = m * (0.22 + 0.4 * R());
        const from = 0.25 + 0.3 * R();
        cs.push({ x: Math.cos(ang) * rr, y: Math.sin(ang) * rr, ang, sp: 0.45 + 1.1 * R(), grow: 0.2 + 0.35 * R(), spin: (R() - 0.5) * 0.5, from, end: Math.min(1, from + 0.42 + 0.25 * R()), side: (R() - 0.5) * 0.7 });
      }
      const Wt = new Float32Array(K * gw * gw), sd = ((n.seed || 1) % 991) + 3, sig2 = (m * 0.28) ** 2;
      for (let gy = 0; gy < gw; gy++) for (let gx = 0; gx < gw; gx++) {
        const wx = gx * G - m + m * 0.55 * (fbm(gx / 9, gy / 9, sd) - 0.5), wy = gy * G - m + m * 0.55 * (fbm(gx / 9 + 31, gy / 9 + 17, sd + 5) - 0.5);
        const o = (gy * gw + gx) * K; let sum = 0;
        for (let k = 0; k < K; k++) { const dx = wx - cs[k].x, dy = wy - cs[k].y, w = Math.exp(-(dx * dx + dy * dy) / sig2); Wt[o + k] = w; sum += w; }
        for (let k = 0; k < K; k++) Wt[o + k] = sum > 0 ? Wt[o + k] / sum : 1 / K;
      }
      let src = null; try { src = sp.getContext('2d').getImageData(0, 0, S, S).data; } catch {   }
      P = n.pieces = { K, cs, Wt, gw, G, src, list: [], done: !src };
      if (!src) { P.list = null; return P; }
    }
    const k = P.list.length, c = document.createElement('canvas'); c.width = c.height = S;
    const g = c.getContext('2d'), im = g.createImageData(S, S), px = im.data, { src, Wt, gw, G, K } = P;
    for (let y = 0; y < S; y++) {
      const fy = y / G, y0 = fy | 0, ty = fy - y0;
      for (let x = 0; x < S; x++) {
        const i = (y * S + x) * 4, a = src[i + 3]; if (!a) continue;
        const fx = x / G, x0 = fx | 0, tx = fx - x0, o = (y0 * gw + x0) * K + k, o2 = o + gw * K;
        const w = (Wt[o] * (1 - tx) + Wt[o + K] * tx) * (1 - ty) + (Wt[o2] * (1 - tx) + Wt[o2 + K] * tx) * ty;
        px[i] = src[i]; px[i + 1] = src[i + 1]; px[i + 2] = src[i + 2]; px[i + 3] = a * w;
      }
    }
    g.putImageData(im, 0, 0);
    P.list.push(c);
    if (P.list.length === K) { P.done = true; P.src = null; P.Wt = null; }
    return P;
  }
  drawNebula(p, n, age) {
    const L = this.nebulaLife(n, age);
    let P = null;
    if (L.pre || L.d > 0) { P = this.nebulaPieces(n); if (L.d > 0) while (!P.done) P = this.nebulaPieces(n); }
    if (!p || L.a <= 0.003) return;
    const ctx = this.ctx, size = L.size, nm = this.nvA === undefined ? 1 : this.nvA;
    ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.translate(p.x, p.y);
    const h = this.holes.find((o) => o.core && Math.hypot(o.x - p.x, o.y - p.y) < 9 * o.te + size);
    if (h) {
      const d = Math.hypot(h.x - p.x, h.y - p.y), ang = Math.atan2(h.y - p.y, h.x - p.x), f = Math.max(0, 1 - d / (9 * h.te + size));
      ctx.rotate(ang); ctx.scale(1 + 0.7 * f, 1 / (1 + 0.25 * f)); ctx.rotate(-ang);
    }
    ctx.rotate(n.rot || 0);
    if (L.d <= 0 || !P || !P.done || !P.list) { ctx.globalAlpha = L.a * (1 - smooth01(L.d)) * nm; ctx.drawImage(this.nebulaSprite(n), -size, -size, size * 2, size * 2); }
    else {
      const e = L.d ** 1.3, q = size / (P.list[0].width / 2);
      for (let k = 0; k < P.K; k++) {
        const c = P.cs[k], fade = 1 - smooth01((L.d - c.from) / (c.end - c.from));
        if (fade <= 0) continue;
        const s = 1 + c.grow * L.d, r = Math.hypot(c.x, c.y) || 1, ux = c.x / r, uy = c.y / r, out = 1.2 * e * c.sp * size, cx = c.x * q, cy = c.y * q;
        ctx.globalAlpha = ((L.a * fade) / s ** 0.7) * nm;
        ctx.save(); ctx.translate(cx + out * (ux - c.side * uy), cy + out * (uy + c.side * ux)); ctx.rotate(c.spin * L.d); ctx.scale(s, s); ctx.translate(-cx, -cy);
        ctx.drawImage(P.list[k], -size, -size, size * 2, size * 2); ctx.restore();
      }
    }
    ctx.restore();
  }
  novaVar(n) {
    if (n._v) return n._v;
    const R = rng((n.seed || 1) + 101), pick = R();
    const v = { rise: 3000 + 2500 * R(), hold: 2000 + 2500 * R(), spikes: pick < 0.25 ? 0 : pick < 0.75 ? 4 : 6, srot: R() * TAU, ang: R() * TAU, lean: 1 + 0.35 * R(), flash: 0.6 + 0.4 * R(), slen: [] };
    for (let i = 0; i < 6; i++) v.slen.push(0.5 + 0.9 * R());
    v.wave = 0.4 + 1.4 * R() ** 1.6;
    return (n._v = v);
  }
  flareLevel(n, age) { const v = this.novaVar(n); return age < v.rise ? (age / v.rise) ** 2 : age < v.rise + v.hold ? 1 : Math.max(0, 1 - (age - v.rise - v.hold) / 53000); }
  drawFlare(p, age, hue, n) {
    if (!p) return;
    if (n.kind === 'blaze') return this.drawBlaze(p, age, n);
    const ctx = this.ctx, v = this.novaVar(n), f = this.flareLevel(n, age), sc = Math.max(0.6, n.scale || 1);
    if (f > 0.01) {
      const gr = (4 + 30 * f) * sc;
      ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(v.ang); ctx.scale(v.lean, 1);
      const g = ctx.createRadialGradient(0, 0, 0, 0, 0, gr);
      g.addColorStop(0, rgba(hue, 0.5 * f)); g.addColorStop(0.4, rgba(hue, 0.16 * f)); g.addColorStop(1, rgba(hue, 0));
      ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0, 0, gr, 0, TAU); ctx.fill(); ctx.restore();
      this.drawRays(p, v, 0.85 * f, (10 + 52 * f) * sc, 0.8 + 0.9 * f);
      ctx.fillStyle = rgba('#ffffff', Math.min(0.85, 0.25 + 0.6 * f)); ctx.beginPath(); ctx.arc(p.x, p.y, (0.8 + 1.6 * f) * Math.min(1.2, sc), 0, TAU); ctx.fill();
    }
    const done = v.rise + v.hold;
    if (age > done && !(n.kind === 'kepler' || n.kind === 'veil')) {
      const on = Math.min(1, (age - done) / 12000, (NEBULA_MS - age) / 60000, n.endAt ? 1 - (Date.now() - n.endAt) / n.endMs : 1), ph = (age % 1100) / 1100, pulse = Math.exp(-((Math.min(ph, 1 - ph) / 0.06) ** 2));
      if (on <= 0) return;
      const hr = 4 + 1.5 * pulse, halo = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, hr);
      halo.addColorStop(0, rgba('#dcecff', on * (0.06 + 0.08 * pulse))); halo.addColorStop(1, rgba('#dcecff', 0));
      ctx.fillStyle = halo; ctx.beginPath(); ctx.arc(p.x, p.y, hr, 0, TAU); ctx.fill();
      ctx.fillStyle = rgba('#f6faff', on * (0.18 + 0.1 * pulse)); ctx.beginPath(); ctx.arc(p.x, p.y, 0.9 + 0.4 * pulse, 0, TAU); ctx.fill();
      const ba = age * 0.00025, bl = 6 + 4 * pulse;
      ctx.strokeStyle = rgba('#cfe6ff', on * (0.04 + 0.08 * pulse)); ctx.lineWidth = 1; ctx.beginPath();
      ctx.moveTo(p.x - Math.cos(ba) * bl, p.y - Math.sin(ba) * bl); ctx.lineTo(p.x + Math.cos(ba) * bl, p.y + Math.sin(ba) * bl); ctx.stroke();
    }
  }
  drawBlaze(p, age, n) {
    const v = this.novaVar(n), f = this.flareLevel(n, age), sc = n.scale || 1;
    const ctx = this.ctx;
    if (f > 0.01) {
      const fan = rng(n.seed)() * TAU + (n.rot || 0);
      ctx.save(); ctx.globalCompositeOperation = 'lighter';
      const gr = (12 + 60 * f) * sc, g = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, gr);
      g.addColorStop(0, `rgba(255,255,255,${0.3 * f})`); g.addColorStop(0.15, `rgba(205,222,255,${0.2 * f})`); g.addColorStop(0.45, `rgba(70,100,250,${0.09 * f})`); g.addColorStop(1, 'rgba(50,70,240,0)');
      ctx.fillStyle = g; ctx.beginPath(); ctx.arc(p.x, p.y, gr, 0, TAU); ctx.fill();
      const fr = (18 + 40 * f) * sc, fx = p.x + Math.cos(fan) * fr * 0.8, fy = p.y + Math.sin(fan) * fr * 0.8;
      const fg = ctx.createRadialGradient(fx, fy, 0, fx, fy, fr);
      fg.addColorStop(0, `rgba(235,80,160,${0.11 * f})`); fg.addColorStop(1, 'rgba(200,40,90,0)');
      ctx.fillStyle = fg; ctx.beginPath(); ctx.arc(fx, fy, fr, 0, TAU); ctx.fill();
      ctx.restore();
    }
    const L = this.nebulaLife(n, age), na = L.a * (1 - smooth01(L.d)), lv = Math.max(f, 0.35 * na);
    if (lv <= 0.01) return;
    this.drawRays(p, v, lv, (14 + 80 * lv) * sc, 1 + 1.1 * lv);
    if (f > 0.01) { ctx.fillStyle = `rgba(255,255,255,${Math.min(0.75, 0.25 + 0.5 * f)})`; ctx.beginPath(); ctx.arc(p.x, p.y, (1 + 1.8 * f) * sc, 0, TAU); ctx.fill(); }
  }
  drawRays(p, v, lv, L, th) {
    const ctx = this.ctx, sp = this.spikeSprite(), nm = this.nvA === undefined ? 1 : this.nvA;
    ctx.save(); ctx.globalCompositeOperation = 'lighter';
    for (let i = 0; i < 8; i++) {
      const main = i % 2 === 0, len = L * (main ? 0.8 + (0.28 * (v.slen[i % 6] - 0.5)) / 0.9 : 0.36 + (0.12 * (v.slen[(i + 3) % 6] - 0.5)) / 0.9);
      ctx.globalAlpha = (main ? 0.75 : 0.4) * lv * nm;
      ctx.translate(p.x, p.y); ctx.rotate(v.srot + (i * Math.PI) / 4);
      ctx.drawImage(sp, sp.width / 2, 0, sp.width / 2, sp.height, 0, -th * (main ? 1 : 0.7), len, 2 * th * (main ? 1 : 0.7));
      ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
    }
    ctx.restore();
  }
  spikeSprite() {
    if (this.spikeImg) return this.spikeImg;
    const c = document.createElement('canvas'); c.width = 256; c.height = 10;
    const g = c.getContext('2d'); g.translate(128, 5); g.scale(1, 5 / 128);
    const rg = g.createRadialGradient(0, 0, 0, 0, 0, 128);
    rg.addColorStop(0, 'rgba(255,255,255,1)'); rg.addColorStop(0.05, 'rgba(236,243,255,0.6)'); rg.addColorStop(0.3, 'rgba(210,225,255,0.18)'); rg.addColorStop(1, 'rgba(190,210,255,0)');
    g.fillStyle = rg; g.beginPath(); g.arc(0, 0, 128, 0, TAU); g.fill();
    return (this.spikeImg = c);
  }
  glitchAt(t, k) {
    const n = Math.floor(t / 140), h = (x) => { const s = Math.sin(x * 12.9898) * 43758.5453; return s - Math.floor(s); };
    if (h(n) > 0.03 + 0.05 * k) return null;
    return { dx: (h(n + 0.31) - 0.5) * 16 * k, dy: (h(n + 0.77) - 0.5) * 5 * k, seed: n };
  }
  scramble(s, seed) {
    const J = '#%&@!?/\\<>*$01', h = (x) => { const v = Math.sin(x * 78.233) * 43758.5453; return v - Math.floor(v); };
    return [...s].map((c, i) => (c !== ' ' && h(seed * 31 + i) < 0.35 ? J[Math.floor(h(seed * 7 + i * 13) * J.length)] : c)).join('');
  }
  drawAlarm(x, y, r, t, k, col) {
    const ctx = this.ctx, W = this.W || 1200, H = this.H || 800, siren = 0.5 + 0.5 * Math.sin(t / 380);
    ctx.save();
    const v = ctx.createRadialGradient(W / 2, H / 2, Math.min(W, H) * 0.3, W / 2, H / 2, Math.hypot(W, H) * 0.6);
    v.addColorStop(0, rgba(col, 0)); v.addColorStop(1, rgba(col, k * (0.1 + 0.24 * siren)));
    ctx.fillStyle = v; ctx.fillRect(0, 0, W, H);
    const tr = Math.max(r * 3.2, 45), th = ctx.createRadialGradient(x, y, r * 0.6, x, y, tr);
    th.addColorStop(0, rgba(col, k * (0.16 + 0.24 * siren))); th.addColorStop(1, rgba(col, 0));
    ctx.fillStyle = th; ctx.beginPath(); ctx.arc(x, y, tr, 0, TAU); ctx.fill();
    ctx.restore();
  }
  updateNova() {
    const nv = (this.plugin.hub.globe() || {}).nova, now = performance.now(), demo = (this.demoNovaUntil || 0) > now;
    const hot = demo || nv === true, calm = !demo && !nv;
    if (!this.nova && hot) this.nova = { t0: now, end: 0 };
    else if (this.nova && !this.nova.end && calm) this.nova.end = now;
    else if (this.nova && this.nova.end && hot) this.nova.end = 0;
    if (this.nova && this.nova.end && now - this.nova.end > 5000) this.nova = null;
  }
  drawNova(gx, gy, gr, t) {
    const n = this.nova; if (!n) return;
    const ctx = this.ctx, now = performance.now(), age = now - n.t0, glow = '#dffcef';
    const level = Math.min(1, age / 1500) * (n.end ? Math.max(0, 1 - (now - n.end) / 5000) : 1);
    if (age < 2600) {
      const e = age / 2600, fl = ctx.createRadialGradient(gx, gy, 0, gx, gy, gr * (1 + 5 * e));
      fl.addColorStop(0, rgba('#ffffff', 0.75 * (1 - e) ** 1.5)); fl.addColorStop(1, rgba(glow, 0));
      ctx.fillStyle = fl; ctx.beginPath(); ctx.arc(gx, gy, gr * (1 + 5 * e), 0, TAU); ctx.fill();
      ctx.strokeStyle = rgba(glow, 0.55 * (1 - e)); ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(gx, gy, gr * (1.2 + 14 * e), 0, TAU); ctx.stroke();
    }
    if (level <= 0) return;
    const co = ctx.createRadialGradient(gx, gy, gr * 0.8, gx, gy, gr * 2.9);
    co.addColorStop(0, rgba(glow, (0.2 + 0.06 * Math.sin(t / 300)) * level)); co.addColorStop(0.45, rgba(C.mint, 0.08 * level)); co.addColorStop(1, rgba(C.mint, 0));
    ctx.fillStyle = co; ctx.beginPath(); ctx.arc(gx, gy, gr * 2.9, 0, TAU); ctx.fill();
    ctx.strokeStyle = glow; ctx.lineWidth = 1; ctx.globalAlpha = 0.12 * level; ctx.beginPath();
    for (let i = 0; i < 28; i++) {
      const a = (i / 28) * TAU + t * 0.00004, len = gr * (1.25 + 0.7 * (0.5 + 0.5 * Math.sin(t / 700 + i * 1.7)));
      ctx.moveTo(gx + Math.cos(a) * gr * 1.02, gy + Math.sin(a) * gr * 1.02); ctx.lineTo(gx + Math.cos(a) * len, gy + Math.sin(a) * len);
    }
    ctx.stroke(); ctx.globalAlpha = 1;
    for (const k of [0, 1750]) {
      const e = ((age + k) % 3500) / 3500;
      ctx.strokeStyle = rgba(glow, 0.28 * (1 - e) * level); ctx.lineWidth = 1.2; ctx.beginPath(); ctx.arc(gx, gy, gr * (1.05 + 3.2 * e), 0, TAU); ctx.stroke();
    }
  }
  explode(m) {
    if (!(m.sx > -50 && m.sx < this.W + 50 && m.sy > -50 && m.sy < this.H + 50)) return;
    const parts = Array.from({ length: 70 }, () => ({ a: Math.random() * TAU, v: 0.04 + Math.random() * 0.22, s: Math.random() < 0.3 ? 2 : 1.2, c: Math.random() < 0.5 ? C.sand : '#ffe7b8' }));
    this.blasts.push({ x: m.sx, y: m.sy, t0: performance.now(), parts, size: 1 });
  }
  crumble(m) {
    const parts = Array.from({ length: 16 }, () => ({ a: Math.random() * TAU, v: 0.01 + Math.random() * 0.05, s: 1.2, c: '#c4bdb0' }));
    this.blasts.push({ x: m.sx, y: m.sy, t0: performance.now(), parts, size: 0.35 });
  }
  drawBlasts(now) {
    const ctx = this.ctx;
    this.blasts = this.blasts.filter((b) => now - b.t0 < 2600);
    for (const b of this.blasts) {
      const age = now - b.t0, e = age / 2600, S = b.size;
      const fl = ctx.createRadialGradient(b.x, b.y, 0, b.x, b.y, (6 + 60 * e) * S);
      fl.addColorStop(0, rgba('#ffffff', 0.8 * (1 - e) ** 2)); fl.addColorStop(1, rgba(C.sand, 0));
      ctx.fillStyle = fl; ctx.beginPath(); ctx.arc(b.x, b.y, (6 + 60 * e) * S, 0, TAU); ctx.fill();
      ctx.strokeStyle = rgba(C.sand, 0.5 * (1 - e)); ctx.lineWidth = 1.2; ctx.beginPath(); ctx.arc(b.x, b.y, (8 + 140 * e) * S, 0, TAU); ctx.stroke();
      for (const p of b.parts) {
        const d = p.v * age * (1 - age / 5200);
        ctx.globalAlpha = 1 - e; ctx.fillStyle = p.c;
        ctx.fillRect(b.x + Math.cos(p.a) * d, b.y + Math.sin(p.a) * d + 0.00002 * age * age, p.s, p.s);
      }
      ctx.globalAlpha = 1;
    }
  }
  fxOn() { return !this.intro && !this.lapse; }
  activity(kind, path, old) {
    const A = this.act, now = performance.now();
    if (kind === 'modify' && ((this.edit && this.edit.path === path) || (A.typed && A.typed.path === path && now - A.typed.at < TYPED_MS))) return;
    const ex = excludeList(this.plugin.settings);
    if (ex.length && ex.some((e) => path.startsWith(e))) return;
    if (kind === 'modify') {
      const ch = A.chat || (A.chat = new Map()), c = ch.get(path) || { s: 0, at: now, q: false };
      c.s = c.s * Math.exp(-(now - c.at) / CHAT_TAU) + 1; c.at = now; ch.set(path, c);
      if (c.s >= CHAT_AT) { if (!c.q) { c.q = true; this.note(`quiet: ${path} keeps being rewritten, no more rockets for it while it does`); } return; }
      c.q = false;
    }
    if (A.seenAt > 0 && now - A.seenAt > AWAY_MS) { if (kind === 'delete') this.gone(path, now); return; }
    A.work = Math.min(3, this.workLevel(now) + 0.5);
    if (A.work >= 1) A.ambAt = Math.min(A.ambAt || Infinity, now + 500 + 1500 * Math.random());
    const B = A.burst || (A.burst = { t0: now, last: now, paths: new Set() });
    B.last = now; B.paths.add(path);
    if (kind === 'delete') { this.gone(path, now); return; }
    if (kind === 'modify') { const n = this.byPath.get(path); if (n && this.big) n.promo = 1; }
    let from = null, moved = false;
    if (kind === 'create') { const nm = baseName(path), i = A.held.findIndex((h) => h.name === nm); if (i >= 0) { from = A.held[i].node; moved = true; A.held.splice(i, 1); } }
    A.win.push({ at: now, path });
    while (A.wh < A.win.length && now - A.win[A.wh].at > FLOOD_MS) A.wh++;
    if (A.wh > 512) { A.win.splice(0, A.wh); A.wh = 0; }
    if (!A.flood && A.win.length - A.wh >= FLOOD_N) {
      const paths = new Set();
      for (let i = A.wh; i < A.win.length; i++) paths.add(A.win[i].path);
      for (const p of A.pend.keys()) paths.add(p);
      A.pend.clear();
      A.queue = A.queue.filter((e) => { if (e.kind === 'burst' || e.kind === 'delete') return true; if (e.n.v < 1) e.n.v = 1; paths.add(e.n.path); return false; });
      A.flood = { t0: now, last: now, paths };
      A.cap = { f: A.flood, t0: now, out: Infinity };
    }
    if (A.flood) { A.flood.paths.add(path); if (A.win.length - A.wh >= FLOOD_N / 2) A.flood.last = now; return; }
    if (kind === 'create') { A.pend.set(path, moved ? { kind: 'move', from } : { kind: 'create', at: now }); return; }
    if (kind === 'rename') {
      const o = this.byPath.get(old) || null, dir = (p) => p.slice(0, p.lastIndexOf('/') + 1);
      A.pend.set(path, !o ? { kind: 'create', at: now } : dir(old) !== dir(path) ? { kind: 'move', from: o } : { kind: 'touch' });
      if (o && A.last === o) A.last = null;
      return;
    }
    const n = this.byPath.get(path);
    if (n) A.queue.push({ n, kind: 'edit', from: null, due: A.queue.length ? now + 60 + 440 * Math.random() ** 1.6 : now, per: 0 });
  }
  workLevel(now) { const A = this.act; A.work *= Math.exp(-Math.max(0, now - A.workAt) / WORK_TAU); A.workAt = now; return A.work; }
  ambient(now) {
    const A = this.act;
    if (this.noAmbient || !this.fxOn() || A.flood) return;
    const S = this.plugin.settings, more = !!settingOf(S, 'rockets'), xb = more ? ROCKETS_BUSY : 1;
    const per5 = this.plugin.settings.videoTools ? Math.min(ROCKETS_PER5_MAX, Math.max(0, Math.round(+settingOf(S, 'rocketsPer5') || 0))) : 0;
    const mode = per5 * 2 + (more ? 1 : 0);
    if (A.ambMode !== mode) { if (A.ambMode !== undefined && A.ambAt) A.ambAt = Math.min(A.ambAt, now); A.ambMode = mode; }
    if (now < A.ambAt) return;
    const first = !A.ambAt;
    if (per5 > 0) A.ambAt = now + (5000 / per5) * (0.65 + 0.7 * Math.random());
    else {
      const w = this.workLevel(now) + (A.typed && now - A.typed.at < TYPED_MS ? 0.6 : 0), wk = Math.min(1, w / WORK_FULL), rate = AMB_IDLE * (more ? ROCKETS_IDLE : 1) + AMB_BUSY * xb * wk * wk;
      A.ambAt = now + Math.min(600000, Math.max(350 / xb, (-Math.log(1 - Math.random()) * 1000) / rate));
    }
    if (first || (!per5 && A.load >= 14 && Math.random() < (A.load >= 22 ? 0.75 : 0.5))) return;
    let amb = 0;
    for (const r of this.rockets) if (r.amb) amb++;
    if (amb >= Math.max(AMB_MAX * xb, 2 * per5)) return;
    const W = this.W, H = this.H, pool = this.ambPool || (this.ambPool = []);
    pool.length = 0;
    for (const a of this.nodes) if (a.v !== 0 && a.px >= 0 && a.py >= 0 && a.px <= W && a.py <= H) pool.push(a);
    if (pool.length < 2) return;
    const b = pool[Math.floor(Math.random() * pool.length)];
    let a = this.gEnd;
    if (Math.random() >= 0.22) {
      const near = Math.random() < 0.6; a = null; let best = Infinity;
      for (let k = 0; k < 3; k++) { const c = pool[Math.floor(Math.random() * pool.length)]; if (c === b) continue; const d = Math.hypot(c.px - b.px, c.py - b.py); if (a === null || (near && d < best)) { a = c; best = d; } }
    }
    if (!a || a === b || !(a.px > -5000)) return;
    this.launch(a, b, 'edit', now);
    this.rockets[this.rockets.length - 1].amb = true;
  }
  gone(path, now) {
    const A = this.act, nm = baseName(path), n = this.byPath.get(path) || null;
    if (A.last && A.last.path === path) A.last = null;
    for (const [p, e] of A.pend) if (e.kind === 'create' && now - e.at < MOVE_MS && baseName(p) === nm) { A.pend.set(p, { kind: 'move', from: n }); return; }
    if (A.flood) for (const p of A.flood.paths) if (p !== path && baseName(p) === nm) return;
    A.held.push({ path, name: nm, node: n, at: now, wall: Date.now() });
    clearTimeout(A.delT);
    if (now - A.held[0].at > 2000) this.settleDeletes(); else A.delT = setTimeout(() => this.settleDeletes(), HOLD_MS);
  }
  settleDeletes() {
    const A = this.act, H = A.held;
    clearTimeout(A.delT);
    if (!H.length) return;
    A.held = [];
    if (this.plugin.views.values().next().value === this) {
      const when = (t) => new Date(t).toLocaleString('en-GB', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' });
      this.plugin.hub.buryAs('note', H.map((h) => { const i = h.path.lastIndexOf('/'), w = when(h.wall); return { id: `${h.path}@${h.wall}`, name: h.name, line: i > 0 ? `${h.path.slice(0, i)} · ${w}` : w, copy: h.path, at: h.wall }; }));
    }
    if (!this.fxOn()) return;
    const list = H.filter((h) => h.node && h.node.px > -5000), M = list.length, now = performance.now();
    if (!M) return;
    if (M < MASS_N && !A.flood) { for (const h of list) A.queue.push({ n: h.node, kind: 'delete', from: null, due: now, per: 0 }); return; }
    A.heat = Math.min(1.6, A.heat + Math.min(0.9, 0.12 * M));
    const S = Math.min(M, 400), per = Math.max(3, Math.min(9, Math.floor(700 / M)));
    for (let j = 0; j < M; j++) {
      const n = list[j].node, k = Math.floor((j * S) / M);
      if (Math.floor(((j + 1) * S) / M) > k) A.queue.push({ n, kind: 'burst', from: null, due: now + (900 * k) / S, per });
      else n.v = 0;
    }
  }
  noteSig(p) {
    const MC = this.app.metadataCache, L = MC.resolvedLinks && MC.resolvedLinks[p], f = this.app.vault.getAbstractFileByPath(p);
    const c = f && MC.getFileCache ? MC.getFileCache(f) : null, fm = c && c.frontmatter, ft = fm ? (fm.tags !== undefined ? fm.tags : fm.tag) : undefined;
    return `${L ? Object.keys(L).sort().join('|') : ''}\t${c && c.tags ? c.tags.map((t) => t.tag).join('|') : ''}\t${ft === undefined ? '' : JSON.stringify(ft)}`;
  }
  sameLinks() {
    const M = this.act.mod;
    if (!M.size || this.rebuildDue) { M.clear(); return false; }
    let same = true;
    for (const [p, s] of M) if (this.noteSig(p) !== s) { same = false; break; }
    M.clear();
    return same;
  }
  landed() {
    const A = this.act, on = this.fxOn();
    if (A.scope !== this.scope) {
      const first = A.scope === null; A.scope = this.scope;
      if (!first) { this.rockets.length = 0; this.flashes.length = 0; this.rocks.length = 0; A.fade.clear(); A.queue.length = 0; A.pend.clear(); A.last = null; return; }
    }
    if (on) {
      for (const r of this.rockets) if (!r.hit && (r.kind === 'create' || r.kind === 'move')) r.b.v = 0;
      for (const e of A.queue) if (e.kind === 'create' || e.kind === 'move') e.n.v = 0;
    }
    if (!A.pend.size) return;
    const now = performance.now();
    for (const [p, e] of A.pend) {
      const n = this.byPath.get(p); if (!n) continue;
      const kind = e.kind === 'touch' ? 'edit' : e.kind === 'move' && !e.from ? 'create' : e.kind;
      if (kind !== 'edit' && on) n.v = 0;
      A.queue.push({ n, kind, from: kind === 'move' ? e.from : null, due: A.queue.length ? now + 60 + 440 * Math.random() ** 1.6 : now, per: 0 });
    }
    A.pend.clear();
  }
  change(n, kind, from, now) {
    const A = this.act, del = kind === 'delete';
    if (!this.fxOn()) { if (!del) { A.last = n; if (n.v < 1) n.v = 1; } return; }
    const src = from || (A.last && this.byPath.get(A.last.path) === A.last ? A.last : this.gEnd);
    if (!del) { A.last = n; if (this.big) n.promo = 1; }
    const every = A.load < 14 ? 1 : A.load < 22 ? 2 : 3, go = ++A.seq >= every;
    if (go) A.seq = 0;
    if (go && src !== n && n.px > -5000 && src.px > -5000) {
      this.launch(src, n, kind, now);
      if (!del) this.volley(n, kind, now, every);
      return;
    }
    if (del) { this.burst(n, now, 14); return; }
    if (n.v < 1) A.fade.set(n, now);
    this.flash(n, now, kind === 'edit' ? 0.7 : 1);
  }
  volley(n, kind, now, every) {
    const A = this.act, B = A.burst, size = B ? B.paths.size : 1, W = this.W, H = this.H;
    const K = Math.min(Math.max(0, ROCKET_CAP - this.rockets.length), Math.max(0, Math.round((size >= 5 ? 1.5 * ROCKET_VOLLEY : ROCKET_VOLLEY) / every) - 1));
    if (!K) return;
    const first = this.rockets[this.rockets.length - 1], wait = kind === 'edit' ? 0 : (first ? first.dur : 1500);
    const pool = [];
    for (const a of this.nodes) if (a !== n && a.v !== 0 && a.px >= 0 && a.py >= 0 && a.px <= W && a.py <= H) pool.push(a);
    let at = 0;
    for (let i = 0; i < K; i++) {
      const globe = i % 3 === 2 || !pool.length, a = globe ? this.gEnd : pool[Math.floor(Math.random() * pool.length)];
      if (!a || !(a.px > -5000)) continue;
      at += 30 + 560 * Math.random() ** 2;
      this.launch(a, n, 'edit', now + wait + at + Math.random() * 380);
    }
  }
  launch(a, b, kind, t0) {
    const dx = b.px - a.px, dy = b.py - a.py, d = Math.hypot(dx, dy), aa = a.adj, ba = b.adj;
    const lin = !!(aa && ba) && (aa.length < ba.length ? aa.includes(b) : ba.includes(a));
    const ge = this.gEnd, mx = (a.px + b.px) / 2 - ge.px, my = (a.py + b.py) / 2 - ge.py;
    const bow = lin ? 0 : (-dy * mx + dx * my >= 0 ? 1 : -1) * (0.22 + 0.14 * Math.random());
    this.rockets.push({ a, b, kind, t0, dur: Math.max(ROCKET_MIN, Math.min(ROCKET_MAX, (ROCKET_MIN + 1.5 * d) * (0.8 + 0.55 * Math.random()))), bow, lin, hit: false });
  }
  drawActivity(now) {
    const A = this.act;
    A.load += ((this.lastCost || 0) - A.load) * 0.05;
    if (A.heat) { A.heat *= Math.exp(-Math.max(0, now - A.heatAt) / 1100); if (A.heat < 0.004) A.heat = 0; }
    A.heatAt = now;
    const away = A.seenAt > 0 && now - A.seenAt > AWAY_MS;
    A.seenAt = now;
    if (away) {
      for (const e of A.queue) if (e.n && e.n.v < 1) e.n.v = 1;
      for (const n of A.fade.keys()) n.v = 1;
      A.queue.length = 0; A.fade.clear(); A.pend.clear(); A.burst = null; A.flood = null; A.cap = null; A.win.length = 0; A.wh = 0;
      A.work = 0; A.workAt = now;
    }
    if (this.lapse) { this.rockets.length = 0; this.flashes.length = 0; this.rocks.length = 0; A.queue.length = 0; A.fade.clear(); A.burst = null; return; }
    const Q = A.queue;
    if (Q.length) {
      let keep = 0;
      for (let i = 0; i < Q.length; i++) {
        const e = Q[i];
        if (e.due > now) { Q[keep++] = e; continue; }
        if (now - e.due > 4000) { if ((e.kind === 'create' || e.kind === 'move') && e.n.v < 1) e.n.v = 1; continue; }
        if (e.kind === 'burst') this.burst(e.n, now, e.per); else this.change(e.n, e.kind, e.from, now);
      }
      Q.length = keep;
    }
    this.ambient(now);
    const F = A.flood;
    if (F && !this.rebuildDue && (now - F.last > FLOOD_QUIET || now - F.t0 > 20000)) this.syncWave(now);
    const B = A.burst;
    if (B && !A.flood && !this.intro && !this.rebuildDue && (now - B.last > FLOOD_QUIET || now - B.t0 > 20000)) { A.burst = null; this.lightWave(now, B.paths); }
    if (A.fade.size) for (const [n, t] of A.fade) { const k = (now - t) / 600; if (k >= 1) { n.v = 1; A.fade.delete(n); } else n.v = Math.max(0.02, smooth01(k)); }
    if (A.heat) this.drawHoleHeat(Math.min(1, A.heat));
    if (this.rocks.length) this.drawRocks(now);
    if (this.rockets.length) this.drawRockets(now);
    if (this.flashes.length) this.drawFlashes(now);
    if (A.cap) this.drawSyncCap(now);
  }
  drawRockets(now) {
    const ctx = this.ctx, R = this.rockets, B = this.rb || (this.rb = [[], [], [], [], [], [], [], []]), HR = this.rhr || (this.rhr = []), HP = this.rhp || (this.rhp = []);
    for (const L of B) L.length = 0;
    HR.length = 0; HP.length = 0;
    const ease = (s) => (s <= 0 ? 0 : s >= 1 ? 1 : s < 0.5 ? 4 * s * s * s : 1 - ((2 - 2 * s) ** 3) / 2);
    let keep = 0;
    for (let i = 0; i < R.length; i++) {
      const r = R[i], u = (now - r.t0) / r.dur;
      if (u < 0) { R[keep++] = r; continue; }
      if (u >= 1 && !r.hit) { r.hit = true; this.landRocket(r, now); }
      if (u >= 1 + ROCKET_LAG) continue;
      R[keep++] = r;
      const a = r.a, b = r.b, ax = a.px, ay = a.py, bx = b.px, by = b.py;
      const kx = (ax + bx) / 2 - r.bow * (by - ay), ky = (ay + by) / 2 + r.bow * (bx - ax), h = ease(u), tl = ease(u - ROCKET_LAG);
      let px = ax, py = ay;
      for (let j = 0; j <= 8; j++) {
        const s = tl + ((h - tl) * j) / 8, w = 1 - s;
        const x = w * w * ax + 2 * w * s * kx + s * s * bx, y = w * w * ay + 2 * w * s * ky + s * s * by;
        if (j) B[j - 1].push(px, py, x, y);
        px = x; py = y;
      }
      if (u < 1) { HR.push(r); HP.push(px, py); }
    }
    R.length = keep;
    ctx.lineCap = 'round';
    for (let j = 0; j < 8; j++) {
      const L = B[j]; if (!L.length) continue;
      const k = (j + 1) / 8;
      ctx.strokeStyle = C.sand; ctx.globalAlpha = 0.16 * k; ctx.lineWidth = 3;
      for (let m = 0; m < L.length; m += 4) { ctx.beginPath(); ctx.moveTo(L[m], L[m + 1]); ctx.lineTo(L[m + 2], L[m + 3]); ctx.stroke(); }
      ctx.strokeStyle = '#fffaf0'; ctx.globalAlpha = 0.55 * k * k; ctx.lineWidth = 0.9;
      for (let m = 0; m < L.length; m += 4) { ctx.beginPath(); ctx.moveTo(L[m], L[m + 1]); ctx.lineTo(L[m + 2], L[m + 3]); ctx.stroke(); }
    }
    ctx.lineCap = 'butt';
    if (HR.length) {
      const g = this.dotGlow(C.sand);
      ctx.globalAlpha = 0.9;
      for (let m = 0; m < HR.length; m++) ctx.drawImage(g, HP[2 * m] - 9, HP[2 * m + 1] - 9, 18, 18);
      for (let m = 0; m < HR.length; m++) {
        const r = HR[m], x = HP[2 * m], y = HP[2 * m + 1];
        if (r.kind === 'create' || r.kind === 'move') { ctx.fillStyle = this.theme().ink ? inkOf(r.b.color) : r.b.color; ctx.globalAlpha = 0.9; ctx.beginPath(); ctx.arc(x, y, 2.4, 0, TAU); ctx.fill(); }
        else if (r.kind === 'delete' && this.byPath.get(r.b.path) !== r.b) { ctx.fillStyle = '#a8a196'; ctx.globalAlpha = 0.7; ctx.beginPath(); ctx.arc(r.b.px, r.b.py, 2, 0, TAU); ctx.fill(); }
      }
      ctx.fillStyle = '#ffffff'; ctx.globalAlpha = 0.95; ctx.beginPath();
      for (let m = 0; m < HR.length; m++) { const x = HP[2 * m], y = HP[2 * m + 1]; ctx.moveTo(x + 1.6, y); ctx.arc(x, y, 1.6, 0, TAU); }
      ctx.fill();
    }
    ctx.globalAlpha = 1;
  }
  landRocket(r, now) {
    const b = r.b;
    if (r.kind === 'delete') { this.burst(b, now, 14); return; }
    if (r.amb) { this.flash(b, now, 0.45, '#fffaf0', 600); return; }
    if (b.v < 1) this.act.fade.set(b, now);
    if (this.big) b.promo = 1;
    this.flash(b, now, 1);
  }
  flash(n, t0, k, col = '#fffaf0', dur = 700, a = 1) { this.flashes.push({ n, x: 0, y: 0, t0, k, col, dur, a }); }
  flashAt(x, y, t0, k, col = '#fffaf0', dur = 700, a = 1) { this.flashes.push({ n: null, x, y, t0, k, col, dur, a }); }
  drawFlashes(now) {
    const ctx = this.ctx, F = this.flashes, W = this.W, H = this.H, TH = this.theme(), pc = TH.ink ? TH.flash : null;
    let keep = 0;
    for (let i = 0; i < F.length; i++) {
      const f = F[i], e = (now - f.t0) / f.dur;
      if (e >= 1) continue;
      F[keep++] = f;
      if (e < 0) continue;
      const x = f.n ? f.n.px : f.x, y = f.n ? f.n.py : f.y;
      if (x < -60 || y < -60 || x > W + 60 || y > H + 60) continue;
      const q = 1 - e, Rr = (5 + 20 * (1 - q * q)) * f.k;
      ctx.globalAlpha = Math.min(1, 0.9 * q * q) * f.a; ctx.drawImage(this.dotGlow(pc && f.col === '#fffaf0' ? pc : f.col), x - Rr, y - Rr, Rr * 2, Rr * 2);
      if (f.k >= 1) { const R2 = Rr * 2; ctx.globalAlpha = 0.35 * q * f.a; ctx.drawImage(this.dotGlow(pc || C.sand), x - R2, y - R2, R2 * 2, R2 * 2); }
    }
    F.length = keep; ctx.globalAlpha = 1;
  }
  burst(n, now, count) {
    n.v = 0;
    const x = n.px, y = n.py;
    if (!(x > -80 && y > -80 && x < this.W + 80 && y < this.H + 80)) return;
    this.flashAt(x, y, now, 0.9, '#d8d1c4', 650);
    for (let i = 0; i < count; i++) {
      const a = Math.random() * TAU, sp = 0.02 + Math.random() * 0.075;
      this.rocks.push({ x0: x, y0: y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp, t0: now, x, y, s: Math.random() < 0.3 ? 1.8 : 1.1, g: Math.random() < 0.5 ? 0 : 1, f0: 0, ox: 0, oy: 0, fd: 1300 + Math.random() * 1200, sw: (Math.random() < 0.5 ? -1 : 1) * (1.6 + Math.random() * 2.2), fade: 0 });
    }
  }
  drawRocks(now) {
    const ctx = this.ctx, K = this.rocks, A = this.act, hole = this.holes.find((o) => o.core && o.x > -5000) || null;
    const RB = this.rkb || (this.rkb = [[], [], [], [], [], [], [], []]);
    for (const L of RB) L.length = 0;
    let keep = 0;
    for (let i = 0; i < K.length; i++) {
      const r = K[i], age = now - r.t0;
      let a = 1, sz = r.s;
      if (age < 650) { const k = 220 * (1 - Math.exp(-age / 220)); r.x = r.x0 + r.vx * k; r.y = r.y0 + r.vy * k; }
      else {
        if (!r.f0) { r.f0 = now; if (hole) { r.ox = r.x - hole.x; r.oy = r.y - hole.y; r.fd += Math.min(2000, 1.5 * Math.hypot(r.ox, r.oy)); } else { r.fade = 1; r.fd = 700; } }
        if (!r.fade && !hole) { r.fade = 1; r.f0 = now; r.fd = 700; }
        const s = (now - r.f0) / r.fd;
        if (s >= 1) { if (!r.fade) A.heat = Math.min(1.6, A.heat + 0.035); continue; }
        if (r.fade) a = 1 - s;
        else {
          const e = s * s, sc = (1 - e) ** 1.2, an = r.sw * e, c = Math.cos(an), sn = Math.sin(an);
          r.x = hole.x + (r.ox * c - r.oy * sn) * sc; r.y = hole.y + (r.ox * sn + r.oy * c) * sc;
          sz *= 0.45 + 0.55 * sc;
          if (s > 0.8) a = (1 - s) / 0.2;
        }
      }
      K[keep++] = r;
      const lv = Math.min(3, Math.floor(a * 4));
      RB[r.g * 4 + lv].push(r.x, r.y, sz);
    }
    K.length = keep;
    for (let key = 0; key < 8; key++) {
      const L = RB[key]; if (!L.length) continue;
      ctx.fillStyle = key < 4 ? '#a8a196' : '#76716a'; ctx.globalAlpha = ((key & 3) + 0.5) / 4; ctx.beginPath();
      for (let m = 0; m < L.length; m += 3) { const z = L[m + 2]; ctx.rect(L[m] - z / 2, L[m + 1] - z / 2, z, z); }
      ctx.fill();
    }
    ctx.globalAlpha = 1;
  }
  drawHoleHeat(k) {
    const h = this.holes.find((o) => o.core && o.x > -5000);
    if (!h) return;
    if (!this.heatRing) {
      const c = document.createElement('canvas'); c.width = c.height = 96;
      const g = c.getContext('2d'), gr = g.createRadialGradient(48, 48, 0, 48, 48, 48);
      gr.addColorStop(0, rgba(C.sand, 0)); gr.addColorStop(0.28, rgba(C.sand, 0)); gr.addColorStop(0.4, rgba('#fff4d6', 0.5)); gr.addColorStop(0.55, rgba(C.sand, 0.22)); gr.addColorStop(0.8, rgba(C.sand, 0.05)); gr.addColorStop(1, rgba(C.sand, 0));
      g.fillStyle = gr; g.fillRect(0, 0, 96, 96);
      this.heatRing = c;
    }
    const ctx = this.ctx, R = h.rs * 3.4 * (1 + 0.25 * k) + 6;
    ctx.globalAlpha = Math.min(1, 0.85 * k); ctx.drawImage(this.heatRing, h.x - R, h.y - R, R * 2, R * 2); ctx.globalAlpha = 1;
  }
  lightWave(now, touched) {
    const W = this.W, H = this.H, hot = [], soft = [];
    let dmax = 1;
    for (const n of this.nodes) {
      if (!(n.px > -5000) || n.v === 0) continue;
      const t = touched.has(n.path);
      if (!t && !(n.px > 0 && n.py > 0 && n.px < W && n.py < H)) continue;
      n.wd = Math.hypot(n.x, n.y, n.z); if (n.wd > dmax) dmax = n.wd;
      (t ? hot : soft).push(n);
    }
    const S = Math.min(soft.length, WAVE_N);
    for (let i = 0; i < S; i++) { const n = soft[Math.floor((i * soft.length) / S)]; this.flash(n, now + (WAVE_MS * n.wd) / dmax, 0.4, '#fffaf0', 1200, 0.5); }
    hot.sort((a, b) => a.wd - b.wd);
    const HS = Math.min(hot.length, 1200);
    for (let i = 0; i < HS; i++) { const n = hot[Math.floor((i * hot.length) / HS)]; this.flash(n, now + (WAVE_MS * n.wd) / dmax, 0.75, '#fffaf0', 1300); }
    return hot;
  }
  syncWave(now) {
    const A = this.act, F = A.flood, B = A.burst;
    A.flood = null; A.burst = null;
    if (A.cap && A.cap.f === F) A.cap.out = now + WAVE_MS + 3000;
    const list = this.lightWave(now, B ? new Set([...F.paths, ...B.paths]) : F.paths);
    if (!list.length) return;
    const W = this.W, H = this.H, vis = list.filter((n) => n.px > 0 && n.py > 0 && n.px < W && n.py < H), RN = Math.min(SYNC_ROCKETS, vis.length);
    let prev = A.last && this.byPath.get(A.last.path) === A.last ? A.last : this.gEnd;
    for (let i = 0; i < RN; i++) {
      const n = vis[Math.floor(((i + 0.5) * vis.length) / RN)];
      if (n === prev) continue;
      this.launch(prev, n, 'edit', now + 200 + 150 * i + Math.random() * 320); prev = n;
      if (i % 2 === 0) this.launch(this.gEnd, n, 'edit', now + 260 + 150 * i + Math.random() * 520);
    }
    if (prev !== this.gEnd) A.last = prev;
  }
  drawSyncCap(now) {
    const A = this.act, cp = A.cap, ge = this.gEnd, ctx = this.ctx;
    if (now - cp.out >= 900) { A.cap = null; return; }
    if (ge.px < -5000) return;
    const k = smooth01((now - cp.t0) / 500) * (cp.out === Infinity ? 1 : 1 - smooth01((now - cp.out) / 900));
    if (k < 0.01) return;
    ctx.font = `9.5px ${this.mono()}`; ctx.textAlign = 'center'; ctx.fillStyle = C.sand; ctx.globalAlpha = 0.55 * k;
    ctx.fillText(`SYNC · ${cp.f.paths.size} NOTES`, ge.px, ge.py + ge.r + ge.capY);
    ctx.textAlign = 'left'; ctx.globalAlpha = 1;
  }
  inkSky(F) {
    if (this.inkS && this.inkS.src === F) return this.inkS.c;
    const c = document.createElement('canvas'); c.width = F.width; c.height = F.height;
    const g = c.getContext('2d'), S = this.starSrc;
    if (S && S.painted && S.TW === F.width && this.sky === F && g) {
      this.paintStars(c, S, S.painted, null, true);
      const W = c.width, H = c.height, R = rng(9311), dens = this.starDens, hole = this.hole, by = new Map();
      for (let k = 0, n = Math.round((W * H) / PAPER.extra); k < n; k++) {
        const x = Math.floor(R() * W), y = Math.floor(R() * H), br = R();
        if (R() > (dens ? dens(x, y) : 1) * (hole ? hole(x, y) : 1)) continue;
        const a = Math.round(60 + 195 * br * br);
        let L = by.get(a);
        if (!L) by.set(a, (L = []));
        L.push(x, y, br > 0.93 ? 2 : 1);
      }
      for (const [a, L] of by) {
        g.fillStyle = `rgba(232, 232, 232, ${(a / 255).toFixed(4)})`;
        for (let j = 0; j < L.length; j += 3) g.fillRect(L[j], L[j + 1], L[j + 2], L[j + 2]);
      }
      this.inkS = { src: F, c };
      return c;
    }
    g.drawImage(F, 0, 0);
    const D = c.width && c.height && g.getImageData ? g.getImageData(0, 0, c.width, c.height) : null;
    if (D && D.data) {
      const d = D.data, W = c.width, H = c.height, R = rng(9311), dens = this.starDens, hole = this.hole;
      for (let i = 3; i < d.length; i += 4) if (d[i]) d[i] = Math.min(255, PAPER.inkA + d[i] * PAPER.inkK);
      const put = (x, y, a) => { if (x >= W || y >= H) return; const i = (y * W + x) * 4; d[i] = d[i + 1] = d[i + 2] = 232; if (a > d[i + 3]) d[i + 3] = a; };
      for (let k = 0, n = Math.round((W * H) / PAPER.extra); k < n; k++) {
        const x = Math.floor(R() * W), y = Math.floor(R() * H), br = R();
        if (R() > (dens ? dens(x, y) : 1) * (hole ? hole(x, y) : 1)) continue;
        const a = 60 + 195 * br * br;
        put(x, y, a);
        if (br > 0.93) { put(x + 1, y, a); put(x, y + 1, a); put(x + 1, y + 1, a); }
      }
      g.putImageData(D, 0, 0);
    }
    this.inkS = { src: F, c };
    return c;
  }
  inkBand(img) {
    if (this.inkB && this.inkB.src === img) return this.inkB.c;
    const c = document.createElement('canvas'); c.width = img.width; c.height = img.height;
    const g = c.getContext('2d');
    for (let i = 0; i < PAPER.bandK; i++) g.drawImage(img, 0, 0);
    g.globalCompositeOperation = 'source-in'; g.fillStyle = PAPER.band; g.fillRect(0, 0, c.width, c.height);
    g.globalCompositeOperation = 'source-over';
    const u = document.createElement('canvas'); u.width = c.width; u.height = c.height;
    const ug = u.getContext('2d'), blur = 'filter' in ug;
    if (blur) ug.filter = `blur(${PAPER.soft}px)`;
    ug.drawImage(c, 0, 0);
    if (blur) ug.filter = 'none';
    const D = c.width && c.height && g.getImageData ? g.getImageData(0, 0, c.width, c.height) : null;
    const U = D && ug.getImageData ? ug.getImageData(0, 0, u.width, u.height) : null;
    if (D && D.data && U && U.data && PAPER.grain) {
      const d = D.data, s = U.data, W = c.width, H = c.height, R = rng(7177), b = parseInt(PAPER.band.slice(1, 3), 16);
      const lo = parseInt(PAPER.speckLo.slice(1, 3), 16), hi = parseInt(PAPER.speck.slice(1, 3), 16);
      let top = 1;
      for (let i = 3; i < s.length; i += 4) if (s[i] > top) top = s[i];
      for (let i = 0; i < d.length; i += 4) {
        const v = s[i + 3] / top;
        if (R() < PAPER.grain * Math.pow(v, PAPER.curve)) {
          d[i] = d[i + 1] = d[i + 2] = Math.round(lo + (hi - lo) * Math.min(1, 1.4 * v)); d[i + 3] = 140 + R() * 115;
        } else { d[i] = d[i + 1] = d[i + 2] = b; d[i + 3] = 255 * PAPER.wash * v; }
      }
      for (let k = 0, n = Math.round((W * H) / PAPER.bandStars); k < n; k++) {
        const x = Math.floor(R() * (W - 1)), y = Math.floor(R() * (H - 1)), v = s[(y * W + x) * 4 + 3] / top;
        if (R() > v * v) continue;
        for (const j of [0, 4, 4 * W, 4 * W + 4]) { const i = (y * W + x) * 4 + j; d[i] = d[i + 1] = d[i + 2] = hi; d[i + 3] = 255; }
      }
      g.putImageData(D, 0, 0);
    }
    this.inkB = { src: img, c };
    return c;
  }
  dotGlow(col) {
    const gq = Math.round(this.sv('glow') / 4) * 4;
    if (!this.glows || this.glowsQ !== gq) { this.glows = new Map(); this.glowsQ = gq; }
    const cache = this.glows;
    let c = cache.get(col);
    if (c) return c;
    c = document.createElement('canvas'); c.width = c.height = 48;
    const g = c.getContext('2d'), gr = g.createRadialGradient(24, 24, 0, 24, 24, 24), gk = gq / 100;
    gr.addColorStop(0, rgba(col, 0.55 * gk)); gr.addColorStop(0.25, rgba(col, 0.22 * gk)); gr.addColorStop(0.6, rgba(col, 0.05 * gk)); gr.addColorStop(1, rgba(col, 0));
    g.fillStyle = gr; g.fillRect(0, 0, 48, 48);
    cache.set(col, c);
    return c;
  }
  drawMoon(m, p, t, now, near = 0) {
    const ctx = this.ctx, a = 0.45 + 0.55 * p.near, isNew = (m.newUntil || 0) > now, col = m.dim ? C.muted : C.sand;
    const r = (m === this.hoverMoon ? 3.6 : 2.7) * Math.max(0.8, p.s / this.k);
    const glow = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, r * (isNew ? 7 : 4.5)), gk = this.sv('glow') / 100;
    glow.addColorStop(0, rgba(col, (isNew ? 0.4 + 0.2 * Math.sin(t / 200) : 0.2) * a * gk)); glow.addColorStop(1, rgba(col, 0));
    ctx.fillStyle = glow; ctx.beginPath(); ctx.arc(p.x, p.y, r * (isNew ? 7 : 4.5), 0, TAU); ctx.fill();
    ctx.fillStyle = rgba(m === this.hoverMoon ? '#ffffff' : col, m.dim ? a * 0.7 : a); ctx.beginPath(); ctx.arc(p.x, p.y, r, 0, TAU); ctx.fill();
    if (m.ring) {
      const dash = !!m.ring.dashed;
      ctx.strokeStyle = rgba(m.ring.color || C.sand, (dash ? 0.6 : 0.85) * a); ctx.lineWidth = 1;
      if (dash) ctx.setLineDash([2, 2.5]);
      ctx.beginPath(); ctx.arc(p.x, p.y, r + 3.4, 0, TAU); ctx.stroke();
      if (dash) ctx.setLineDash([]);
    }
    const sp = this.labelSprite(m.name, col), base = m.dim ? 0.35 : 0.55;
    ctx.globalAlpha = (base + (0.95 - base) * near) * a;
    ctx.drawImage(sp, p.x + r + 5, p.y + 3 - sp.base, sp.width / sp.dpr, sp.height / sp.dpr);
    ctx.globalAlpha = 1;
  }
  labelSprite(text, col) {
    const key = text + '|' + col, cache = this.labelSprites || (this.labelSprites = new Map());
    let c = cache.get(key);
    if (c) return c;
    if (cache.size > 400) cache.clear();
    const dpr = Math.max(2, this.dpr || 1), font = `9.5px ${this.mono()}`, m = document.createElement('canvas').getContext('2d');
    m.font = font;
    c = document.createElement('canvas'); c.width = Math.ceil((m.measureText(text).width + 4) * dpr); c.height = Math.ceil(16 * dpr);
    c.dpr = dpr; c.base = 11;
    const g = c.getContext('2d'); g.scale(dpr, dpr); g.font = font; g.fillStyle = col; g.fillText(text, 1, c.base);
    cache.set(key, c);
    return c;
  }
  reuseSky(W, H) {
    const K = this.plugin.skyKeep;
    if (!K || W > K.skyW || H > K.skyH || K.sky === this.sky) return false;
    Object.assign(this, K); this.skyAt = performance.now(); this.holeStale();
    this.living = Array.from({ length: this.livingN() }, () => this.newLiving(Date.now(), true));
    return true;
  }
  livingN() { return Math.round(140 * starScale(settingOf(this.plugin.settings, 'stars'))); }
  holeStale() { if (this.holeSprite) this.holeSprite.sky = null; this.holeJob = null; }
  heldLeft(t0) { return Math.max(1.5, (this.heldEnd || t0 + HELD_MS) - t0); }
  skyStep(W, H) {
    if (this.starsDirty && this.sky && this.starSrc && (!this.skyJob || this.skyJob.re)) { this.starsDirty = false; this.skyRedo = true; this.skyJob = { W: this.skyW, H: this.skyH, re: true, it: this.restarGen() }; }
    if (!(this.skyJob && this.skyJob.re) && this.reuseSky(W, H)) { this.skyJob = null; return; }
    if (!this.skyJob || W > this.skyJob.W || H > this.skyJob.H) {
      if (this.sky && !this.steady()) return;
      this.skyJob = { W, H, it: this.skyGen(W, H) };
    }
    const t0 = performance.now(), re = !!this.skyJob.re, held = this.opening();
    for (let i = 0; i < (re || held ? 64 : SKY_STEPS) && performance.now() - t0 < (held ? this.heldLeft(t0) : re ? 14 : SKY_MS); i++) if (this.skyJob.it.next().done) { this.skyJob = null; return; }
  }
  *starsTo(S, want) {
    const { R, TW, TH, dens, hole } = S;
    for (; S.x.length < want && S.tries < want * 4; S.tries++) {
      if (S.tries && S.tries % SKY_SLICE === 0) yield;
      const x = Math.floor(R() * TW), y = Math.floor(R() * TH);
      if (R() > dens(x, y) * hole(x, y)) continue;
      const br = R();
      S.x.push(x); S.y.push(y); S.b.push(br);
      if (br > 0.9 && R() < 0.3) { S.k.push(2); S.ph.push(R() * 6.3); } else { S.k.push(br > 0.97 && R() < 0.4 ? 1 : 0); S.ph.push(0); }
    }
  }
  paintStars(img, S, n, cut = null, ink = false) {
    const g = img.getContext('2d'), TW = cut ? cut.TW : img.width, twinkle = [];
    n = Math.min(n, S.x.length);
    if (!cut) { g.clearRect(0, 0, TW, img.height); S.painted = n; }
    const key = new Int16Array(n), cnt = new Uint32Array(512);
    for (let i = 0; i < n; i++) {
      const br = S.b[i], a = 0.07 + Math.pow(br, 2.4) * 0.72;
      if (cut) {
        const X = (((S.x[i] - cut.x) % TW) + TW) % TW, Y = S.y[i] - cut.y;
        if (S.k[i] === 2 || (X >= cut.S && X < TW - 2) || Y < -2 || Y >= cut.S) { key[i] = -1; continue; }
      }
      if (S.k[i] === 2) { twinkle.push({ x: S.x[i], y: S.y[i], a: a + 0.15, big: br > 0.988, ph: S.ph[i] }); key[i] = -1; continue; }
      key[i] = S.k[i] * 256 + Math.round(a * 255); cnt[key[i]]++;
    }
    const off = new Uint32Array(513);
    for (let j = 0; j < 512; j++) off[j + 1] = off[j] + cnt[j];
    const at = off.slice(0, 512), ord = new Uint32Array(off[512]);
    for (let i = 0; i < n; i++) if (key[i] >= 0) ord[at[key[i]]++] = i;
    for (let j = 0; j < 512; j++) {
      if (!cnt[j]) continue;
      g.fillStyle = rgba(j >= 256 ? C.sky : C.text, ink ? Math.min(255, PAPER.inkA + (j & 255) * PAPER.inkK) / 255 : (j & 255) / 255);
      for (let m = off[j]; m < off[j + 1]; m++) {
        const i = ord[m], sz = S.b[i] > 0.988 ? 2 : 1;
        let x = S.x[i], y = S.y[i];
        if (cut) { x = (((x - cut.x) % TW) + TW) % TW; if (x >= TW - 2) x -= TW; y -= cut.y; }
        g.fillRect(x, y, sz, sz); if (!cut && x > TW - 2) g.fillRect(x - TW, y, sz, sz);
      }
    }
    return twinkle;
  }
  *restarGen() {
    const S = this.starSrc, want = Math.round(((S.TW * S.TH) / 250) * starScale(settingOf(this.plugin.settings, 'stars')));
    yield* this.starsTo(S, want);
    this.starHold();
    const tw = this.paintStars(this.sky, S, want), K = this.plugin.skyKeep;
    const tw0 = this.twinkle || [], tnow = performance.now();
    for (let i = 0; i < tw.length; i++) tw[i].at = i < tw0.length ? tw0[i].at : tnow;
    this.twOut = tw.length < tw0.length ? { L: tw0.slice(tw.length), at: tnow } : null;
    this.twinkle = tw; if (K && K.sky === this.sky) K.twinkle = tw;
    this.inkS = null;
    this.holeStale();
    const ln = this.livingN(), L0 = this.living || [];
    this.living = L0.length >= ln ? L0.slice(0, ln) : L0.concat(Array.from({ length: ln - L0.length }, () => this.newLiving(Date.now(), false)));
    this.skyRedo = false;
  }
  starHold() {
    const F = this.sky;
    if (!F) return;
    const Fi = this.theme().ink ? this.inkSky(F) : F, X = this.starX, now = performance.now();
    if (X && X.at && X.mix && X.mixAt && X.mix.width === Fi.width && X.mix.height === Fi.height) { const o = X.old; X.old = X.mix; X.mix = o; X.mixAt = 0; X.at = now; return; }
    const c = (X && X.old) || document.createElement('canvas');
    if (c.width !== Fi.width || c.height !== Fi.height) { c.width = Fi.width; c.height = Fi.height; }
    const g = c.getContext('2d');
    g.setTransform(1, 0, 0, 1, 0, 0); g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1; g.clearRect(0, 0, c.width, c.height); g.drawImage(Fi, 0, 0);
    this.starX = { old: c, mix: X ? X.mix : null, at: now, mixAt: 0 };
  }
  liftBake(W, H, TH, dk, theme) {
    const dpr = this.dpr || 1, look = `${theme}|${dk}`, key = `${W}|${H}|${dpr}|${look}`, ink = !!TH.ink;
    let B = this.bake;
    this.bakeWant = key;
    if (!B || B.key !== key) {
      const same = (Q) => Q && Q.dk === dk && Q.ink === ink, keep = B && B.done && same(B) ? B : same(this.bakeKeep) ? this.bakeKeep : null;
      this.bakeKeep = keep;
      if (keep && !this.steady()) { this.bake = keep; return keep; }
      const c = document.createElement('canvas'), cw = Math.max(1, Math.round((W + 2 * SHIFT) * dpr)), ch = Math.max(1, Math.round(H * dpr));
      c.width = cw; c.height = ch;
      const g = c.getContext('2d'), D = g && g.createImageData && g.putImageData ? g.createImageData(cw, ch) : null;
      if (!D || !D.data || !/^#[0-9a-f]{6}$/i.test(TH.bg)) { this.bake = { key, look, dk, ink, c: null }; this.bakeKeep = null; return null; }
      const bg = [1, 3, 5].map((i) => parseInt(TH.bg.slice(i, i + 2), 16)), N = 1024, lut = new Float32Array(3 * (N + 1)), k = 2 * (1 - dk / 100);
      for (let i = 0; i <= N; i++) { const L = liftAt(i / N, TH, k); for (let j = 0; j < 3; j++) lut[3 * i + j] = bg[j] + (L[j] - bg[j]) * L[3]; }
      B = this.bake = { key, look, dk, ink, W, H, dpr, c, g, D, lut, N, row: 0, s: 0x2545f491, cx: (W / 2 + SHIFT) * dpr, cy: H * 0.47 * dpr, R: Math.max(W, H) * LIFT_R * dpr, done: false };
    }
    if (!B.c) return null;
    if (!B.done) {
      const { D, lut, N, cx, cy, R } = B, d = D.data, cw = B.c.width, ch = B.c.height, t0 = performance.now();
      let s = B.s;
      const held = this.opening(), rows = held ? 400 : 96, ms = held ? this.heldLeft(t0) : 5;
      for (let r0 = B.row; B.row < ch && B.row - r0 < rows && performance.now() - t0 < ms;) {
        for (let m = 0; m < 16 && B.row < ch; m++, B.row++) {
          const dy = (B.row + 0.5 - cy) / R, dy2 = dy * dy;
          for (let x = 0, i = B.row * cw * 4; x < cw; x++, i += 4) {
            const dx = (x + 0.5 - cx) / R, q = Math.sqrt(dx * dx + dy2) * N, j = 3 * (q < N ? q | 0 : N);
            s ^= s << 13; s ^= s >>> 17; s ^= s << 5;
            const u = (s & 0xffff) / 65536 + ((s >>> 16) & 0xffff) / 65536 - 1;
            d[i] = lut[j] + u; d[i + 1] = lut[j + 1] + u; d[i + 2] = lut[j + 2] + u; d[i + 3] = 255;
          }
        }
      }
      B.s = s;
      if (B.row >= ch) {
        B.g.putImageData(D, 0, 0); B.D = null; B.done = true;
        if (this.bakeKeep && this.bakeKeep !== B) { B.from = this.bakeKeep; B.at = performance.now(); B.ms = this.bakeKeep.look !== look ? SET_XF : 0; }
        this.bakeKeep = null;
      }
    }
    return B.done ? B : this.bakeKeep;
  }
  drawBake(B, W, H, lcx) {
    const ctx = this.ctx, bw = B.c.width / B.dpr, bh = B.c.height / B.dpr;
    if (B.W === W && B.H === H) { ctx.drawImage(B.c, Math.round((lcx - W / 2 - SHIFT) * this.dpr) / this.dpr, 0, bw, bh); return; }
    const s = Math.max(W / B.W, H / B.H);
    ctx.drawImage(B.c, lcx - (B.W / 2 + SHIFT) * s, H * 0.47 - B.H * 0.47 * s, bw * s, bh * s);
  }
  vigStep(W, H, TH, dk, key) {
    let J = this.vigJob;
    if (!J || J.key !== key) {
      const c = document.createElement('canvas'); c.width = Math.max(1, Math.round(W / 2)); c.height = Math.max(1, Math.round(H / 2));
      const g = c.getContext('2d'), E = TH.edge, V = TH.vig, deep = 0.5 + dk / 100, EC = TH.edgeCol || [255, 255, 255];
      const cw = c.width, ch = c.height, r0 = E ? 0 : Math.min(cw, ch) * 0.3, r1 = Math.hypot(cw, ch) * (E ? 0.55 : 0.62);
      const alpha = (u) => { const s = smooth01(u); return Math.min(1, E ? (E[0] + (E[1] - E[0]) * s) * deep : 0.4 * s * deep); };
      const D = g && g.createImageData && g.putImageData ? g.createImageData(cw, ch) : null;
      if (!D || !D.data) {
        if (g) {
          const gr = g.createRadialGradient(cw / 2, ch / 2, r0, cw / 2, ch / 2, r1);
          for (let i = 0; i <= 8; i++) gr.addColorStop(i / 8, E ? `rgba(${EC[0]}, ${EC[1]}, ${EC[2]}, ${alpha(i / 8).toFixed(3)})` : `rgba(${V[0]}, ${V[1]}, ${V[2]}, ${alpha(i / 8).toFixed(3)})`);
          g.fillStyle = gr; g.fillRect(0, 0, cw, ch);
        }
        this.vig = this.vigFrom({ c, key, dk, screen: !!E }); this.vigJob = null; return;
      }
      J = this.vigJob = { key, dk, c, g, D, alpha, col: E ? EC : V, r0, span: r1 - r0, row: 0, s: 0x9e3779b9, screen: !!E };
    }
    const { D, alpha, col, r0, span } = J, d = D.data, cw = J.c.width, ch = J.c.height, mx = cw / 2, my = ch / 2, t0 = performance.now();
    let s = J.s;
    const held = this.opening(), rows = held ? 256 : 64, ms = held ? this.heldLeft(t0) : 4;
    for (let y0 = J.row; J.row < ch && J.row - y0 < rows && performance.now() - t0 < ms;) {
      for (let m = 0; m < 8 && J.row < ch; m++, J.row++) {
        const dy2 = (J.row + 0.5 - my) ** 2;
        for (let x = 0, i = J.row * cw * 4; x < cw; x++, i += 4) {
          const u = (Math.sqrt((x + 0.5 - mx) ** 2 + dy2) - r0) / span;
          s ^= s << 13; s ^= s >>> 17; s ^= s << 5;
          const a = alpha(u) * 255;
          d[i] = col[0]; d[i + 1] = col[1]; d[i + 2] = col[2]; d[i + 3] = a > 0 ? a + (s & 0xffff) / 65536 + ((s >>> 16) & 0xffff) / 65536 - 1 : 0;
        }
      }
    }
    J.s = s;
    if (J.row >= ch) { J.g.putImageData(D, 0, 0); this.vig = this.vigFrom({ c: J.c, key, dk: J.dk, screen: J.screen }); this.vigJob = null; }
  }
  vigFrom(V) {
    const O = this.vig, look = (k) => k.slice(0, k.lastIndexOf('|', k.lastIndexOf('|') - 1));
    if (O && O.c && O.key !== V.key && O.screen === V.screen && look(O.key) !== look(V.key)) { V.from = O; V.at = performance.now(); O.from = null; }
    return V;
  }
  glowFrame(W, H, TH, dk, S) {
    this.glR = null;
    const ink = !!TH.ink, A = TH.amb || (ink ? INK_AMB : null), amb = ink ? 0 : settingOf(S, 'ambient') / 100, rim = settingOf(S, 'rim') / 100, now = performance.now();
    if (!A || this.cx === undefined || this.cy === undefined) return null;
    const Rg = Math.min((this.outerMax || 1.8 * (this.rmax || 400)) * (this.k || 1) * (this.zoomLand || this.zoom || 1), GLOW_VIEW * W);
    if (!(Rg > 4)) return null;
    const gs = Math.min(GLOW_CAP, amb * GLOW_BASE), rs = Math.min(2, rim * (0.5 + dk / 100));
    let E = this.glE;
    if (!E) E = this.glE = { g: gs, r: rs, t: now };
    else { const k = 1 - Math.exp(-Math.max(0, now - E.t) / GLOW_EASE); E.g += (gs - E.g) * k; E.r += (rs - E.r) * k; E.t = now; if (Math.abs(E.g - gs) < 0.003) E.g = gs; if (Math.abs(E.r - rs) < 0.003) E.r = rs; }
    if (gs <= 0 && rs <= 0 && E.g <= 0 && E.r <= 0) return null;
    const key = `${W}|${H}|${Math.round(Rg / 8)}|${settingOf(S, 'theme')}|${gs.toFixed(2)}|${rs.toFixed(2)}`;
    let L = this.gl;
    if (!L || L.key !== key) {
      if ((gs > 0 || rs > 0) && (!L || this.steady())) {
        let rc = TH.vig;
        if (ink) { const u = parseInt(unmirror(INK_RIM).slice(1), 16); rc = [u >> 16, (u >> 8) & 255, u & 255]; }
        this.glowBake(W, H, TH, key, Rg, gs, rs, Math.min(Rg, RIM_VIEW * W), A, rc);
      }
      L = this.gl;
    }
    if (!L || !L.c) return null;
    const fw = this.glowKeep(), fade = L.at > 0 ? smooth01((now - L.at) / GLOW_XF) : 1, P = fade < 1 && L.prev && L.prev.c ? L.prev : null;
    if (L.prev && fade >= 1) L.prev = null;
    const place = (B) => [Math.round(this.cx - B.cxS), Math.round(this.cy - B.cyS), B.c.width * 2, B.c.height * 2];
    const gA = (B) => (B.gs > 0 ? Math.min(1, E.g / B.gs) : 0), rA = (B) => (B.rs > 0 ? Math.min(1, E.r / B.rs) : 0);
    const [x, y, w, h] = place(L), pp = P ? place(P) : null;
    const rimOf = (B, at, wt) => ({ c: B.rc, x: at[0], y: at[1], w: at[2], h: at[3], a: rA(B) * fw * wt, edge: B.edge || 0, col: B.rimCol });
    const r1 = rimOf(L, [x, y, w, h], fade), r0 = P ? rimOf(P, pp, 1 - fade) : null;
    if (r1.a > 0.002 || (r0 && r0.a > 0.002)) this.glR = Object.assign(r1, { p: r0 && r0.a > 0.002 ? r0 : null });
    const aR = gA(L) * fade, a = aR * fw, pA = P ? gA(P) * (1 - fade) : 0;
    const p = pA > 0.002 ? { c: P.c, x: pp[0], y: pp[1], w: pp[2], h: pp[3], a: pA * fw, aR: pA } : null;
    if (aR <= 0.002 && !p) return null;
    return { c: L.c, x, y, w, h, a, aR, p, sig: `${L.id}|${x}|${y}|${aR.toFixed(3)}|${pA.toFixed(3)}` };
  }
  glowKeep() { return 1; }
  glowBake(W, H, TH, key, Rg, gs, rs, Rr = Rg, A = TH.amb, rimCol = TH.vig) {
    let J = this.glJob;
    if (!J || J.key !== key) {
      const ex = Math.max(2, Math.round(GLOW_FADE[0] * W)), ey = Math.max(2, Math.round(GLOW_FADE[1] * H)), px = SHIFT + Math.round(GLOW_EDGE[0] * W), py = Math.round(GLOW_EDGE[1] * H);
      const cw = Math.max(2, Math.round((W + 2 * px) / 2)), ch = Math.max(2, Math.round((H + 2 * py) / 2));
      const mk = () => { const c = document.createElement('canvas'); c.width = cw; c.height = ch; const g = c.getContext('2d'); return { c, g, D: g && g.createImageData && g.putImageData ? g.createImageData(cw, ch) : null }; };
      const a = mk(), b = mk();
      if (!a.D || !a.D.data || !b.D || !b.D.data) { this.glJob = null; this.gl = { key, c: null, rc: null, gs, rs, id: (this.gl ? this.gl.id : 0) + 1, at: 0 }; return; }
      const st = 8, gw = Math.ceil(cw / st) + 2, gh = Math.ceil(ch / st) + 2, nA = new Float32Array(gw * gh), nB = new Float32Array(gw * gh), cxS = W / 2 + px, cyS = H / 2 + py;
      const WX = new Float32Array(cw);
      for (let x = 0; x < cw; x++) WX[x] = smooth01(Math.min(x + 0.5, cw - x - 0.5) * 2 / ex);
      for (let j = 0; j < gh; j++) {
        for (let i = 0; i < gw; i++) {
          const u = (i * st * 2 - cxS) / Rg, v = (j * st * 2 - cyS) / Rg;
          nA[j * gw + i] = noise2(u * 1.7 + 11.3, v * 3.4 + 4.1, 7101) * 0.65 + noise2(u * 4.1 + 2.7, v * 8.2 + 9.4, 7102) * 0.35;
          nB[j * gw + i] = noise2(u * 1.1 + 5.9, v * 2.2 + 13.7, 7103) * 0.7 + noise2(u * 3.0 + 8.2, v * 6.0 + 1.3, 7104) * 0.3;
        }
      }
      J = this.glJob = { key, a, b, cw, ch, st, gw, nA, nB, cxS, cyS, WX, ey, Rg, Rr, gs, rs, A, rimCol, row: 0, s: 0x6a09e667 };
    }
    const { a, b, cw, ch, st, gw, nA, nB, cxS, cyS, WX } = J, RG = J.Rg, rk = (J.Rg / (J.Rr || J.Rg)) ** 2, da = a.D.data, db = b.D.data, t0 = performance.now(), rimA = A.rim * J.rs * 255, RC = J.rimCol;
    const [c0, c1, c2] = [A.core, A.disc, A.halo], held = this.opening(), rows = held ? 256 : 64, ms = held ? this.heldLeft(t0) : 4;
    const ic = 1 / (GLOW_CORE[0] * GLOW_CORE[0]), id = 1 / (GLOW_DISC[0] * GLOW_DISC[0]), ih = 1 / (GLOW_HALO[0] * GLOW_HALO[0]), irx = 1 / (RIM_REACH[0] * RIM_REACH[0]);
    let s = J.s;
    for (let y0 = J.row; J.row < ch && J.row - y0 < rows && performance.now() - t0 < ms;) {
      for (let m = 0; m < 8 && J.row < ch; m++, J.row++) {
        const v = ((J.row + 0.5) * 2 - cyS) / RG, vc = (v / GLOW_CORE[1]) ** 2, vd = (v / GLOW_DISC[1]) ** 2, vh = (v / GLOW_HALO[1]) ** 2, vr = (v / RIM_REACH[1]) ** 2;
        const fy = J.row / st, iy = fy | 0, ty = fy - iy, r0 = iy * gw, r1 = r0 + gw, wy = smooth01(Math.min(J.row + 0.5, ch - J.row - 0.5) * 2 / J.ey);
        for (let x = 0, i = J.row * cw * 4; x < cw; x++, i += 4) {
          const u = ((x + 0.5) * 2 - cxS) / RG, u2 = u * u, fx = x / st, ix = fx | 0, tx = fx - ix;
          const n1 = (nA[r0 + ix] * (1 - tx) + nA[r0 + ix + 1] * tx) * (1 - ty) + (nA[r1 + ix] * (1 - tx) + nA[r1 + ix + 1] * tx) * ty;
          const n2 = (nB[r0 + ix] * (1 - tx) + nB[r0 + ix + 1] * tx) * (1 - ty) + (nB[r1 + ix] * (1 - tx) + nB[r1 + ix + 1] * tx) * ty;
          const k0 = Math.exp(-(u2 + vc) * ic) * GLOW_CORE_K, k1 = Math.exp(-(((u2 + vd) * id) ** GLOW_DISC_P)) * (0.6 + 0.8 * n1), k2 = Math.exp(-(u2 + vh) * ih) * GLOW_HALO_K * (0.6 + 0.8 * n2);
          s ^= s << 13; s ^= s >>> 17; s ^= s << 5;
          const g = (s & 0xffff) / 65536 + ((s >>> 16) & 0xffff) / 65536 - 1;
          const gw2 = J.gs * WX[x] * wy;
          da[i] = gw2 * (c0[0] * k0 + c1[0] * k1 + c2[0] * k2) + g; da[i + 1] = gw2 * (c0[1] * k0 + c1[1] * k1 + c2[1] * k2) + g; da[i + 2] = gw2 * (c0[2] * k0 + c1[2] * k1 + c2[2] * k2) + g; da[i + 3] = 255;
          const t = (Math.sqrt((u2 * irx + vr) * rk) - RIM_FROM) / RIM_SPAN, al = t <= 0 ? 0 : rimA * smooth01(t);
          db[i] = RC[0]; db[i + 1] = RC[1]; db[i + 2] = RC[2]; db[i + 3] = al > 0 ? al + g : 0;
        }
      }
    }
    J.s = s;
    if (J.row >= ch) {
      a.g.putImageData(a.D, 0, 0); b.g.putImageData(b.D, 0, 0);
      const old = this.gl, prev = old && old.c && old.cxS !== undefined ? { c: old.c, rc: old.rc, gs: old.gs, rs: old.rs, cxS: old.cxS, cyS: old.cyS, edge: old.edge, rimCol: old.rimCol } : null;
      this.gl = { key, c: a.c, rc: b.c, gs: J.gs, rs: J.rs, rr: J.Rr, cxS, cyS, edge: Math.min(1, A.rim * J.rs), rimCol: J.rimCol, prev, id: (old ? old.id : 0) + 1, at: performance.now() };
      this.glJob = null;
    }
  }
  *skyGen(W, H) {
    const Wp = Math.ceil((W * 1.15) / 32) * 32, Hp = Math.ceil((H * 1.15) / 32) * 32;
    const TW = Math.ceil(Math.max(Wp * 2.5, 2600)), TH = Math.ceil(Hp * 1.5);
    const img = document.createElement('canvas'); img.width = TW; img.height = TH;
    const R = rng(20261009), B = () => (R() + R() + R() - 1.5) / 1.5;
    const smooth = (e0, e1, v) => { const k = Math.max(0, Math.min(1, (v - e0) / (e1 - e0))); return k * k * (3 - 2 * k); };
    const PY = (TH - H) / 2 - REST_PITCH * 110, P = (sx, sy) => ({ x: (((sx - 0.7 * SKY_PX) % TW) + TW) % TW, y: sy + PY });
    const clumpy = (x, y) => { const w = x / TW; return fbm(x / 260, y / 260, 11) * (1 - w) + fbm((x - TW) / 260, y / 260, 11) * w; };
    const dens = (x, y) => Math.max(0.12, Math.min(1, 0.35 + 0.9 * (clumpy(x, y) - 0.25)));
    const bandAt = P(W / 2, H / 2);
    const bax = Math.cos(BAND_TILT), bay = Math.sin(BAND_TILT);
    const fromBand = (x, y) => Math.min(...[-TW, 0, TW].map((k) => Math.abs((x - bandAt.x - k) * bay - (y - bandAt.y) * bax)));
    const V1 = P(0.8 * W, 0.76 * H);
    const V2 = [[0.5, 0.24], [0.42, 0.78], [0.62, 0.22], [0.33, 0.25], [0.58, 0.8]]
      .map(([fx, fy]) => ({ x: (V1.x + fx * TW) % TW, y: fy * H + PY }))
      .find((p) => fromBand(p.x, p.y) > 0.45 * H) || { x: (V1.x + 0.5 * TW) % TW, y: 0.24 * H + PY };
    const voids = [{ ...V1, R: 0.17 * H, sq: 1.15, seed: 99 }, { ...V2, R: 0.13 * H, sq: 1.5, seed: 57 }];
    let spot = null;
    for (let i = 0; i < 96; i++) for (const fy of [0.22, 0.32, 0.68, 0.78]) {
      const p = { x: (i / 96) * TW, y: fy * H + PY };
      if (voids.some((v) => { let dx = Math.abs(p.x - v.x); dx = Math.min(dx, TW - dx); return Math.hypot(dx, p.y - v.y) < 2.2 * v.R; })) continue;
      const d = fromBand(p.x, p.y);
      if (!spot || d > spot.d) spot = { x: p.x, y: p.y, d };
    }
    const hole = (x, y) => {
      let f = 1;
      for (const v of voids) {
        let dx = Math.abs(x - v.x); dx = Math.min(dx, TW - dx); const dy = y - v.y;
        if (dx > 3 * v.R || Math.abs(dy) > 3 * v.R) continue;
        const d = Math.hypot(dx, dy * v.sq) / v.R / (0.7 + 0.6 * fbm(x / (v.R * 0.55) + 3.1, y / (v.R * 0.55) + 7.7, v.seed));
        f *= Math.max(0.025, smooth(0.45, 1.25, d)) * (1 + 0.4 * Math.exp(-(((d - 1.45) / 0.3) ** 2)));
      }
      return f;
    };
    const want = Math.round(((TW * TH) / 250) * starScale(settingOf(this.plugin.settings, 'stars')));
    const S = { R, TW, TH, dens, hole, tries: 0, x: [], y: [], b: [], k: [], ph: [] };
    yield* this.starsTo(S, want);
    const twinkle = this.paintStars(img, S, want);
    const band = yield* this.bandGen(Wp, Hp);
    const K = { sky: img, skyW: Wp, skyH: Hp, twinkle, voids, hole, starDens: dens, holeSpot: spot, bandAt, starSrc: S, ...band };
    if (!this.sky && !this.opening()) this.skyFade = performance.now();
    Object.assign(this, K); this.skyAt = performance.now(); this.holeStale(); this.skyRedo = false;
    const now = Date.now();
    this.living = Array.from({ length: this.livingN() }, () => this.newLiving(now, true));
    this.plugin.skyKeep = K;
  }
  *bandGen(W, H) {
    const D = Math.hypot(W, H) / 2, L = Math.ceil(Math.max(2200, 2.2 * D)), h = Math.ceil(1.5 * D);
    const img = document.createElement('canvas'); img.width = L; img.height = h;
    const g = img.getContext('2d'), R = rng(4242), per = L / (3 * D);
    const uc = 0.3, core = (u) => { let d = Math.abs(u - uc); d = Math.min(d, 1 - d); return Math.exp(-((d / 0.11) ** 2)); };
    const wide = (u) => (0.75 + 0.5 * Math.sin(TAU * u + 2.0) ** 2) * (1 + 0.5 * core(u));
    const lane = (u) => D * (0.03 * Math.sin(TAU * 2 * u + 0.4) + 0.017 * Math.sin(TAU * 4 * u + 0.7));
    const smooth = (e0, e1, v) => { const k = Math.max(0, Math.min(1, (v - e0) / (e1 - e0))); return k * k * (3 - 2 * k); };
    const T0 = 0.85 * L, nz = (x, y, s, seed) => { const f = fbm(x / s, y / s, seed); return x < T0 ? f : f + (fbm((x - L) / s, y / s, seed) - f) * smooth(T0, L, x); };
    const sc = 0.18, hw = Math.ceil(L * sc), hh = Math.ceil(h * sc), lum = new Float32Array(hw * hh), warm = new Float32Array(hw * hh), cool = new Float32Array(hw * hh);
    const cols = Array.from({ length: hw }, (_, qx) => {
      const x = qx / sc, u = x / L, c = core(u);
      return { x, c, c13: c ** 1.3, mid: h / 2 + lane(u), bw: BAND_W * D * wide(u), riftC: 0.4 * Math.sin(TAU * 3 * u + 0.8) + 0.25 * Math.sin(TAU * 7 * u + 2.1), riftW: 0.45 + 0.35 * nz(x, 0, 380, 116), riftOn: Math.max(smooth(0.38, 0.62, nz(x, 0, 520, 119)), 0.9 * c) };
    });
    let peak = 0;
    for (let qy = 0; qy < hh; qy++) {
      if (qy && qy % 4 === 0) yield;
      for (let qx = 0; qx < hw; qx++) {
        const K0 = cols[qx], x = K0.x, y = qy / sc, c = K0.c, off = y - K0.mid, a = off / K0.bw;
        if (Math.abs(a) > 7 && Math.abs(off) > 0.5 * D) continue;
        const aw = Math.abs(a + 2.2 * (nz(x, y, 210, 101) - 0.5));
        const profile = 0.72 * Math.exp(-aw * aw / 2) + 0.28 * Math.exp(-aw * aw / 9);
        const wx = x + 140 * (nz(x, y, 330, 104) - 0.5), wy = y + 90 * (nz(x + 77, y, 330, 107) - 0.5);
        const cl = smooth(0.36, 0.68, 0.62 * nz(wx, wy, 120, 110) + 0.38 * nz(wx, wy, 48, 113));
        const bulge = K0.c13 * Math.exp(-((off / (0.24 * D)) ** 2));
        let light = profile * (0.22 + cl) + 1.35 * bulge * (0.5 + 0.5 * cl);
        const rg = Math.exp(-(((a - K0.riftC) / K0.riftW) ** 2)) * K0.riftOn;
        const rift = rg > 0.001 ? rg * smooth(0.4, 0.58, nz(wx, wy * 1.6, 70, 122)) : 0;
        const blot = smooth(0.6, 0.72, nz(wx + 300, wy, 62, 125)) * Math.exp(-a * a / 8);
        light *= 1 - Math.min(0.94, 0.95 * rift + 0.8 * blot);
        const i = qy * hw + qx;
        lum[i] = light; warm[i] = Math.min(1, 0.9 * c * Math.exp(-((off / (0.3 * D)) ** 2)) + 0.25 * rift);
        cool[i] = Math.min(1, cl * (1 - c) * (1 - rift));
        if (light > peak) peak = light;
      }
    }
    const im = g.createImageData(L, h), px = im.data, K = 255 * 0.09;
    for (let y = 0; y < h; y++) {
      if (y && y % 48 === 0) yield;
      const fy = y * sc, y0 = Math.min(hh - 1, Math.floor(fy)), y1 = Math.min(hh - 1, y0 + 1), ty = fy - y0;
      for (let x = 0; x < L; x++) {
        const fx = x * sc, x0 = Math.min(hw - 1, Math.floor(fx)), x1 = x0 + 1 < hw ? x0 + 1 : 0, tx = fx - x0;
        const j00 = y0 * hw + x0, j10 = y0 * hw + x1, j01 = y1 * hw + x0, j11 = y1 * hw + x1;
        const l = (lum[j00] * (1 - tx) + lum[j10] * tx) * (1 - ty) + (lum[j01] * (1 - tx) + lum[j11] * tx) * ty;
        if (l < 0.004) continue;
        const A = Math.floor(K * l * (0.62 + 0.76 * Math.random()) + Math.random());
        if (A <= 0) continue;
        const w = (warm[j00] * (1 - tx) + warm[j10] * tx) * (1 - ty) + (warm[j01] * (1 - tx) + warm[j11] * tx) * ty, i = (y * L + x) * 4;
        const cb = (cool[j00] * (1 - tx) + cool[j10] * tx) * (1 - ty) + (cool[j01] * (1 - tx) + cool[j11] * tx) * ty;
        px[i] = 220 + 22 * w - 16 * cb; px[i + 1] = 216 - 14 * w - 3 * cb; px[i + 2] = 212 - 52 * w + 22 * cb; px[i + 3] = A;
      }
    }
    g.putImageData(im, 0, 0);
    for (const [du, da, r] of [[-0.035, 0.6, 9], [-0.05, 0.9, 6], [0.02, -0.7, 7], [0.31, -0.35, 8], [0.55, 0.5, 6]]) {
      const x = (uc + du) * L, y = h / 2 + lane(uc + du) + da * BAND_W * D, gr = g.createRadialGradient(x, y, 0, x, y, r);
      gr.addColorStop(0, 'rgba(232,140,150,0.10)'); gr.addColorStop(1, 'rgba(232,140,150,0)'); g.fillStyle = gr; g.fillRect(x - r, y - r, 2 * r, 2 * r);
    }
    const at = (x, y) => { const j = Math.min(hh - 1, Math.max(0, Math.floor(y * sc))) * hw + Math.min(hw - 1, Math.floor(x * sc)); return [lum[j] / peak, warm[j]]; };
    let lastW = null;
    const star = (x, y, a, w) => {
      if (w !== lastW) { g.fillStyle = w ? 'rgb(242,220,182)' : C.text; lastW = w; }
      g.globalAlpha = Math.min(1, a);
      const bx = Math.floor(x), by = Math.floor(y);
      g.fillRect(bx, by, 1, 1); if (bx > L - 2) g.fillRect(bx - L, by, 1, 1);
    };
    yield;
    for (let made = 0, tries = 0, n = Math.round(16000 * per); made < n && tries < n * 14; tries++) {
      if (tries && tries % SKY_SLICE === 0) yield;
      const x = R() * L, y = h / 2 + lane(x / L) + (R() - 0.5) * 0.9 * D, [b, w] = at(x, y);
      if (R() > 1.6 * Math.pow(b, 0.8)) continue;
      made++;
      star(x, y, 0.035 + 0.2 * b * R() + (R() > 0.97 ? 0.3 : 0), R() < 0.7 * w);
    }
    for (let made = 0, tries = 0, n = Math.round(22000 * per); made < n && tries < n * 14; tries++) {
      if (tries && tries % SKY_SLICE === 0) yield;
      const x = R() * L, y = h / 2 + lane(x / L) + (R() - 0.5) * 0.8 * D, [b, w] = at(x, y);
      if (R() > 1.4 * b) continue;
      made++;
      star(x, y, 0.012 + 0.04 * R(), R() < 0.8 * w);
    }
    g.globalAlpha = 1;
    return { bandImg: img, bandL: L, bandH: h, coreAlong: uc * L, coreAcross: lane(uc) };
  }
  mono() { if (!this.monoFont) this.monoFont = getComputedStyle(document.body).getPropertyValue('--font-monospace').trim() || 'Consolas, monospace'; return this.monoFont; }
}

class Hub {
  constructor(plugin) {
    this.plugin = plugin; this.sources = new Map(); this.keys = new Map(); this.graves = []; this.cache = {}; this.seq = 0;
    this.api = { version: plugin.manifest.version, C, rgba, addSource: (id) => this.addSource(String(id)) };
  }
  each(fn) { for (const v of this.plugin.views) try { fn(v); } catch (e) { v.fail('a hub call', e); } }
  memo(name, make) { return name in this.cache ? this.cache[name] : (this.cache[name] = make()); }
  dirty() { this.cache = {}; }
  list() { return [...this.sources.values()]; }
  allCards() { return this.memo('cards', () => this.list().flatMap((s) => [...s.cards.values()]).sort((a, b) => a.order - b.order || a.key.localeCompare(b.key))); }
  allMoons() { return this.memo('moons', () => this.list().flatMap((s) => s.moons)); }
  allPins() { return this.memo('pins', () => [...new Set(this.list().flatMap((s) => s.pins))]); }
  tags() { return this.memo('tags', () => this.list().map((s) => s.tag).filter(Boolean)); }
  merged(field) { return this.memo(field, () => { const m = new Map(); for (const s of this.list()) if (s[field]) for (const [k, v] of s[field]) m.set(k, v); return m; }); }
  allHalos() { return this.merged('halos'); }
  allFeatured() { return this.merged('featured'); }
  globe() { return this.memo('globe', () => { let g = null, at = -1; for (const s of this.list()) if (s.globe && s.globeAt > at) { g = s.globe; at = s.globeAt; } return g; }); }
  layout() {
    return this.memo('layout', () => {
      const L = this.list().map((s) => s.layout).filter(Boolean), arr = (x) => (Array.isArray(x) ? x : []);
      return { outer: L.flatMap((l) => arr(l.outer)), freshSince: (L.find((l) => l.freshSince) || {}).freshSince || '', freshSkip: L.flatMap((l) => arr(l.freshSkip)), belt2: L.some((l) => l.belt2) };
    });
  }
  colorOf() { const fs = this.list().map((s) => s.colors).filter(Boolean); return fs.length ? fs[fs.length - 1] : null; }
  fixedOf() { const fs = this.list().map((s) => s.fixed).filter(Boolean); return fs.length ? fs[fs.length - 1] : null; }
  graveKey() { return `${KEY}-graves:${this.plugin.app.vault.getName()}`; }
  loadGraves() { try { const v = JSON.parse(window.localStorage.getItem(this.graveKey())); this.graves = Array.isArray(v) ? v : []; } catch { this.graves = []; } }
  saveGraves() { try { window.localStorage.setItem(this.graveKey(), JSON.stringify(this.graves.slice(0, 2000))); } catch {   } }
  buryAs(src, entries) {
    const have = new Set(this.graves.map((g) => g.id));
    let added = 0;
    for (const e of Array.isArray(entries) ? entries : []) {
      if (!e || e.id == null) continue;
      const gid = `${src}:${e.id}`;
      if (have.has(gid)) continue;
      this.graves.push({ id: gid, name: String(e.name || e.id), line: e.line ? String(e.line) : '', copy: e.copy ? String(e.copy) : '', at: Number(e.at) || Date.now() });
      have.add(gid); added++;
    }
    if (!added) return;
    this.graves.sort((a, b) => b.at - a.at); this.saveGraves(); this.each((v) => v.gravesChanged());
  }
  addSource(id) {
    if (this.sources.has(id)) this.sources.get(id).src.remove();
    const hub = this, S = { id, cards: new Map(), moons: [], globe: null, globeAt: 0, halos: null, featured: null, pins: [], layout: null, colors: null, fixed: null, keys: [] };
    const toMap = (m) => (m instanceof Map ? m : new Map(Object.entries(m || {})));
    const all = (fn) => hub.each(fn);
    S.src = {
      addCard(c) { S.cards.set(String(c.id), { key: `${id}:${c.id}`, order: Number.isFinite(c.order) ? c.order : 100, render: c.render }); hub.dirty(); all((v) => v.mountCards()); },
      removeCard(cid) { S.cards.delete(String(cid)); hub.dirty(); all((v) => v.mountCards()); },
      refresh(cid) { const list = cid === undefined ? [...S.cards.values()] : [S.cards.get(String(cid))].filter(Boolean); all((v) => list.forEach((c) => v.renderCard(c))); },
      setMoons(list) {
        S.moons = (Array.isArray(list) ? list : []).filter((m) => m && m.id != null).map((m) => Object.assign({}, m, { id: String(m.id), key: `${id}:${m.id}`, name: String(m.name || m.id) }));
        hub.dirty(); const moons = hub.allMoons(); all((v) => v.setMoons(moons));
      },
      blast(mid, kind) { all((v) => { const m = v.moons.find((x) => x.key === `${id}:${mid}`); if (m) { if (kind === 'crumble') v.crumble(m); else v.explode(m); } }); },
      ripples(list) {
        const s = (Array.isArray(list) ? list : [list]).map(Number).filter((x) => Number.isFinite(x) && x > 0);
        if (s.length) all((v) => { for (const x of s) if (v.rippleQ.length < 60) v.rippleQ.push(x); v.rippleGap = Math.max(300, Math.min(15000, 55000 / Math.max(1, v.rippleQ.length))); });
      },
      shootingStar() { all((v) => v.shoot()); },
      setGlobe(g) { S.globe = g || null; S.globeAt = ++hub.seq; hub.dirty(); },
      setTag(text) { S.tag = String(text || '').slice(0, 40); hub.dirty(); },
      setHalos(m) { S.halos = toMap(m); hub.dirty(); },
      setFeatured(m) { S.featured = toMap(m); hub.dirty(); },
      pinNames(list) { S.pins = (Array.isArray(list) ? list : []).map(String); hub.dirty(); all((v) => { v.top = null; }); },
      bury(entries) { hub.buryAs(id, entries); },
      addKey(k, label, fn) {
        k = String(k || '').toLowerCase();
        if (k.length !== 1 || 'otgae/?'.includes(k) || typeof fn !== 'function') throw new Error(`Galaxy Vault: can't use the key "${k}"`);
        hub.keys.set(k, { label: String(label || k).toUpperCase(), fn, src: id }); S.keys.push(k); all((v) => v.hint());
      },
      setLayout(lo) { S.layout = lo || null; hub.dirty(); all((v) => v.soon()); },
      setColors(fn) { S.colors = typeof fn === 'function' ? fn : null; hub.dirty(); all((v) => v.soon()); },
      setFixedColors(fn) { S.fixed = typeof fn === 'function' ? fn : null; hub.dirty(); all((v) => v.soon()); },
      toast(text) { all((v) => v.toast(String(text))); },
      copyText(text, label) { const v = [...hub.plugin.views][0]; if (v) v.copyText(String(text), label); else try { navigator.clipboard.writeText(String(text)); } catch {   } },
      remove() {
        if (hub.sources.get(id) !== S) return;
        hub.sources.delete(id);
        for (const k of S.keys) if (hub.keys.get(k) && hub.keys.get(k).src === id) hub.keys.delete(k);
        hub.dirty(); const moons = hub.allMoons();
        all((v) => { v.mountCards(); v.setMoons(moons); v.hint(); v.top = null; v.soon(); });
      },
    };
    this.sources.set(id, S);
    return S.src;
  }
}

class RhoSettings extends PluginSettingTab {
  constructor(app, plugin) { super(app, plugin); this.plugin = plugin; }
  display() {
    const el = this.containerEl, P = this.plugin;
    el.empty();
    const about = el.appendChild(document.createElement('div')); about.className = 'rn-sabout';
    const ah = about.appendChild(document.createElement('div')); ah.className = 'rn-sabout-h'; ah.textContent = 'What it can do';
    const ul = about.appendChild(document.createElement('ul'));
    for (const line of [
      'Shows your vault as a star system: your home note is the globe in the middle, each folder (or tag, or group of linked notes) an orbit, each note a planet on it, links as the lines between them.',
      'Click a planet to read the note on the map, and write in it there; / searches for a note by name.',
      'Follows your work as it happens: a rocket flies to each note you make or edit, unticked tasks glow, notes with a due date show it, and deleted ones fall into a black hole.',
      'Keeps small cards on the left (recent notes, tasks, due dates and more; + adds one).',
      'O is a viewing spot without the panels, A a slow tour of the system, T the vault growing from its first note. ? on the map lists every key.',
    ]) ul.appendChild(document.createElement('li')).textContent = line;
    const again = about.appendChild(document.createElement('button')); again.className = 'rn-sabout-btn'; again.textContent = 'Show the welcome again';
    again.onclick = () => { try { this.app.setting && this.app.setting.close(); } catch {   } P.howTo(); };
    const bar = el.appendChild(document.createElement('div')); bar.className = 'rn-stabs';
    const starts = new Map();
    for (const name of SETTINGS_TABS) {
      const t = bar.appendChild(document.createElement('div')); t.className = 'rn-stab'; t.textContent = name;
      t.onclick = () => { const at = starts.get(name) || bar; at.scrollIntoView({ behavior: 'smooth', block: 'start' }); };
    }
    const find = bar.appendChild(document.createElement('input')); find.className = 'rn-sfind';
    const all = [], F = [];
    for (const name of SETTINGS_TABS) for (const o of settingsOn(name)) all.push([name, o]);
    let lastTab = null, curSec = '';
    for (const [tabName, o] of all) {
      if (o.hidden || (o.only && !P.settings[o.only])) continue;
      if (tabName !== lastTab) {
        if (lastTab !== null) { const h = new Setting(el).setName(tabName).setHeading().settingEl; starts.set(tabName, h); F.push({ el: h, kind: 'div' }); }
        lastTab = tabName; curSec = '';
      }
      if (o.sec) { F.push({ el: new Setting(el).setName(o.sec).setHeading().settingEl, kind: 'sec' }); curSec = o.sec; continue; }
      if (o.act) {
        const s = new Setting(el).setName(o.name).setDesc(o.desc);
        s.addButton((b) => b.setButtonText(o.btn || 'Go').onClick(() => {
          if (o.act === 'resetColors') { P.resetColors(); this.display(); return; }
          if (o.act === 'resetAll') { P.resetAll(); this.display(); return; }
          if (o.act === 'shuffleRingTilt') { P.shuffleRingTilt(); this.display(); return; }
          if (o.act === 'shuffleDiskTilt') { P.shuffleDiskTilt(); this.display(); return; }
          if (o.act === 'shuffleRingColor') { P.shuffleRingColor(); this.display(); return; }
          if (o.act === 'shuffleDiskColor') { P.shuffleDiskColor(); this.display(); return; }
          try { this.app.setting && this.app.setting.close(); } catch {   }
          P.mapAct(o.act);
        }));
        F.push({ el: s.settingEl, kind: 'row', o, sec: curSec, tab: tabName }); continue;
      }
      const s = new Setting(el).setName(o.name).setDesc(o.desc), v = settingOf(P.settings, o.key);
      F.push({ el: s.settingEl, kind: 'row', o, sec: curSec, tab: tabName });
      if (o.exp && s.nameEl && s.nameEl.appendChild) { const t = document.createElement('i'); t.className = 'rn-exp'; t.textContent = 'EXPERIMENTAL'; s.nameEl.appendChild(t); }
      if (o.range) {
        const [lo, hi, st] = o.range, dflt = DEFAULTS[o.key];
        let sl = null, box = null, rb = null;
        const quiet = (x) => { const el = rb && (rb.extraSettingsEl || rb.buttonEl); if (el) el.classList.toggle('rn-off', x === dflt); };
        const put = (x) => { x = Math.max(lo, Math.min(hi, x)); P.setSetting(o.key, x); if (sl) sl.setValue(x); if (box) box.value = String(x); quiet(x); };
        s.addExtraButton((b) => {
          rb = b; b.setIcon('reset').setTooltip(`Back to the default, ${dflt}${o.unit || ''}`).onClick(() => put(dflt));
          const el = b.extraSettingsEl || b.buttonEl; if (el && el.classList) el.classList.add('rn-quiet-reset');
          quiet(v);
        });
        s.addSlider((c) => { sl = c; c.setLimits(lo, hi, st).setValue(v).setDynamicTooltip().onChange((x0) => { const x = snapNice(o, x0); if (x !== x0) c.setValue(x); P.setSetting(o.key, x); if (box) box.value = String(x); quiet(x); }); });
        s.addText((c) => {
          box = c.inputEl; box.type = 'number'; box.min = String(lo); box.max = String(hi); box.step = String(st); box.value = String(v); box.classList.add('rn-setting-num');
          box.addEventListener('change', () => { const x = parseFloat(box.value); if (Number.isFinite(x)) put(Math.round((x - lo) / st) * st + lo); else box.value = String(settingOf(P.settings, o.key)); });
        });
      }
      else if (o.choice) s.addDropdown((c) => { for (const [k, name] of o.choice) c.addOption(k, name); c.setValue(v).onChange((x) => { P.setSetting(o.key, x); if (o.key === 'galaxyPreset' || o.key === 'ringPreset' || o.key === 'diskPreset' || o.key === 'orbitColor' || o.key === 'beltColor' || o.key === 'bgTint' || o.key === 'linkColor' || o.key === 'blackHoleColor' || o.key === 'bhJetColor' || o.key === 'lensColor') this.display(); }); });
      else if (o.color) {
        if (o.when && settingOf(P.settings, o.when[0]) !== o.when[1]) s.settingEl.classList.add('rn-hidden');
        if (s.addColorPicker) s.addColorPicker((c) => c.setValue(v).onChange((x) => P.setSetting(o.key, x)));
        else s.addText((c) => { c.setValue(v).onChange((x) => { if (/^#[0-9a-f]{6}$/i.test(x)) P.setSetting(o.key, x); }); });
      }
      else if (o.toggle) s.addToggle((c) => c.setValue(v).onChange((x) => P.setSetting(o.key, x)));
      else if (o.list && s.controlEl) { const box = s.controlEl.appendChild(document.createElement('div')); box.className = 'rn-chips rn-chips-tab'; folderChips(box, this.app, P, o.key); }
    }
    const none = el.appendChild(document.createElement('div')); none.className = 'rn-snone rn-hidden'; none.textContent = 'No setting matches';
    settingsFindBox(find, F, none);
  }
}

class RhoNetwork extends Plugin {
  diag(line) {
    if (!this.settings || !this.settings.log) return;
    const a = this.app.vault.adapter, file = `${this.manifest.dir}/status.txt`, stamp = `${new Date().toLocaleString('en-GB')}  ${line}`;
    this.logChain = (this.logChain || Promise.resolve()).then(async () => {
      let old = ''; try { if (await a.exists(file)) old = await a.read(file); } catch {   }
      await a.write(file, (old + stamp + '\n').split('\n').filter(Boolean).slice(-40).join('\n') + '\n');
    }).catch(() => {   });
  }
  async onload() {
    VIEW = KEY = this.manifest.id;
    this.clearStars();
    let d = null, fixed = false;
    try { d = await this.loadData(); } catch {   }
    if (!d || typeof d !== 'object') { d = await this.readSpare(); fixed = !!d; if (d) this.diag('settings read back from the spare copy'); }
    if (d) fixed = migrateSettings(d) || fixed;
    this.settings = Object.assign({}, DEFAULTS, d || {});
    this.settings.settingsV = Math.max(SETTINGS_V, +this.settings.settingsV || 0);
    if (fixed) this.saveSettings(); else if (d) this.writeSpare();
    this.views = new Set();
    this.hub = new Hub(this); this.hub.loadGraves();
    this.api = this.hub.api;
    this.diag(`plugin loaded, version ${this.manifest.version}`);
        if (!document.getElementById('vg-rn-vm-styles')) {
          const vms = document.createElement('style'); vms.id = 'vg-rn-vm-styles';
          vms.textContent = [
            '.rho-network-view .rn-box-body img, .rho-network-view .rn-box-body video { max-width: 100%; max-height: 52vh; width: auto; height: auto; object-fit: contain; display: block; margin: 6px auto; border-radius: 3px; }',
            '.rho-network-view .rn-vm { width: 296px; }',
            '.rho-network-view .rn-vm-sec { margin: 12px 0 6px; font-size: 9px; letter-spacing: 0.2em; color: #7a7d84; text-transform: uppercase; }',
            '.rho-network-view .rn-vm-chips { display: flex; flex-wrap: wrap; gap: 5px; }',
            '.rho-network-view .rn-vm-chip { padding: 3px 7px; border: 1px solid rgba(232,230,225,0.14); border-radius: 2px; font-size: 9.5px; color: #b9b6ae; cursor: pointer; transition: all 0.15s; }',
            '.rho-network-view .rn-vm-chip:hover { border-color: rgba(239,224,176,0.45); color: #fff; }',
            '.rho-network-view .rn-vm-chip.on { background: rgba(239,224,176,0.16); border-color: rgba(239,224,176,0.65); color: #efe0b0; }',
            '.rho-network-view .rn-vm-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 6px; margin-top: 8px; }',
            '.rho-network-view .rn-vm-stat { padding: 7px 8px; border: 1px solid rgba(232,230,225,0.12); border-radius: 2px; background: rgba(255,255,255,0.025); display: flex; flex-direction: column; gap: 2px; }',
            '.rho-network-view .rn-vm-stat b { font-size: 14px; color: #efe0b0; font-weight: 500; }',
            '.rho-network-view .rn-vm-stat.warn b { color: #ff7b8a; }',
            '.rho-network-view .rn-vm-stat span { font-size: 8.5px; letter-spacing: 0.14em; color: #7a7d84; }',
            '.rho-network-view .rn-vm-row { display: flex; justify-content: space-between; align-items: center; gap: 8px; padding: 5px 2px; border-bottom: 1px solid rgba(232,230,225,0.06); }',
            '.rho-network-view .rn-vm-name { flex: 1; min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; font-size: 11px; color: #d8d5ce; cursor: pointer; }',
            '.rho-network-view .rn-vm-name:hover { color: #efe0b0; }',
            '.rho-network-view .rn-vm-meta { font-size: 9px; color: #7a7d84; font-weight: normal; white-space: nowrap; }',
            '.rho-network-view .rn-vm-meta.warn { color: #ff7b8a; }',
            '.rho-network-view .rn-vm-x { cursor: pointer; color: #6b6e74; font-size: 10px; padding: 0 3px; }',
            '.rho-network-view .rn-vm-x:hover { color: #ff7b8a; }',
            '.rho-network-view .rn-vm-foot { display: flex; justify-content: space-between; align-items: center; margin-top: 12px; padding-top: 8px; border-top: 1px solid rgba(232,230,225,0.1); font-size: 9.5px; color: #efe0b0; }',
            '.rho-network-view .rn-vm-empty { padding: 14px 4px; font-size: 11px; line-height: 1.5; color: #7a7d84; }',
          ].join('\n');
          document.head.appendChild(vms);
        }
        if (!document.getElementById('vg-rn-styles')) { const st = document.createElement('style'); st.id = 'vg-rn-styles'; st.textContent = "/* Rho Network */\r\n.rho-network-view {\r\n  position: relative;\r\n  overflow: hidden;\r\n  background: #040405;\r\n  color: #e9e6df;\r\n  font-family: var(--font-monospace);\r\n  outline: none;\r\n}\r\n.workspace-leaf-content .view-content.rho-network-view { padding: 0; }\r\n.rho-network-view > canvas { position: absolute; inset: 0; width: 100%; height: 100%; cursor: grab; }\r\n.rho-network-view > canvas.dragging { cursor: grabbing; }\r\n.rho-network-view > canvas.rn-xf { pointer-events: none; cursor: default; }\r\n.rho-network-view > canvas.rn-xf.rn-xf-off { display: none; }\r\n.rho-network-view .rn-top {\r\n  position: absolute; top: 12px; left: 16px; right: 16px;\r\n  display: grid; grid-template-columns: 1fr minmax(160px, 320px) 1fr; align-items: center; gap: 14px; pointer-events: none;\r\n}\r\n.rho-network-view .rn-top-l, .rho-network-view .rn-top-r { display: flex; align-items: center; gap: 14px; }\r\n.rho-network-view .rn-top-r { justify-content: flex-end; }\r\n.rho-network-view .rn-title { font-size: 12px; letter-spacing: 0.22em; color: #e9e6df; white-space: nowrap; }\r\n.rho-network-view .rn-pver { margin-left: 10px; font-size: 9px; letter-spacing: 0.12em; color: #6b6e74; }\r\n.rho-network-view .rn-crumbs {\r\n  pointer-events: auto; display: flex; align-items: center; gap: 8px; min-width: 0; max-width: 320px; overflow: hidden;\r\n  font-size: 9.5px; letter-spacing: 0.16em; text-transform: uppercase; color: #b9b6ae; white-space: nowrap;\r\n}\r\n.rho-network-view .rn-crumbs span { overflow: hidden; text-overflow: ellipsis; }\r\n.rho-network-view .rn-crumbs .up { color: #6b6e74; cursor: pointer; transition: color 0.2s; }\r\n.rho-network-view .rn-crumbs .up:hover { color: #efe0b0; }\r\n.rho-network-view .rn-crumbs i { font-style: normal; color: #3f4247; }\r\n.rho-network-view .rn-tog {\r\n  pointer-events: auto; cursor: pointer; user-select: none; white-space: nowrap;\r\n  font-size: 9px; letter-spacing: 0.16em; color: #55585e; transition: color 0.2s;\r\n}\r\n.rho-network-view .rn-tog:hover { color: #b9b6ae; }\r\n.rho-network-view .rn-tog.on { color: #efe0b0; }\r\n.rho-network-view .rn-query {\r\n  pointer-events: auto; margin: 0; width: 100%; min-width: 0; height: 28px; box-sizing: border-box;\r\n  background-color: var(--rn-t-box); border: 1px solid var(--rn-t-bedge); border-radius: 2px;\r\n  color: #e9e6df; caret-color: var(--rn-t-acc); font-family: var(--font-interface); font-size: 12px; letter-spacing: 0.01em; padding: 0 10px;\r\n  box-shadow: inset 0 1px 0 var(--rn-t-line); transition: border-color 0.6s, background-color 0.6s, box-shadow 0.6s;\r\n  outline: none;\r\n}\r\n.rho-network-view .rn-query:focus { border-color: rgba(var(--rn-t-acc-r), 0.35); box-shadow: inset 0 1px 0 var(--rn-t-line), 0 0 0 3px rgba(var(--rn-t-acc-r), 0.08); transition: border-color 0.2s, background-color 0.6s, box-shadow 0.2s; }\r\n.rho-network-view .rn-query::placeholder { color: #5f6268; letter-spacing: 0.01em; }\r\n.rho-network-view .rn-top-m { position: relative; }\r\n.rho-network-view .rn-query { padding-right: 26px; }\r\n.rho-network-view .rn-qx {\r\n  position: absolute; right: 3px; top: 50%; transform: translateY(-50%); pointer-events: auto; cursor: pointer; user-select: none;\r\n  padding: 4px 7px; font-size: 10px; line-height: 1; color: #85878b; transition: color 0.2s;\r\n}\r\n.rho-network-view .rn-qx:hover { color: var(--rn-t-acc); }\r\n.rho-network-view .rn-live { font-size: 10.5px; letter-spacing: 0.14em; color: #8fd9b6; white-space: nowrap; }\r\n.rho-network-view .rn-cards {\r\n  position: absolute; top: 54px; left: 16px; width: var(--rn-cards-w, 220px); max-height: calc(100% - 118px);\r\n  display: flex; flex-direction: column; gap: 10px; overflow-y: hidden;\r\n  transition: width 0.25s ease;\r\n}\r\n.rho-network-view .rn-cgrip {\r\n  position: absolute; top: 54px; left: calc(var(--rn-cards-w, 220px) + 19px); width: 10px; height: 0; z-index: 3;\r\n  cursor: ew-resize; transition: left 0.25s ease;\r\n}\r\n.rho-network-view .rn-cgrip::after {\r\n  content: ''; position: absolute; top: 6px; bottom: 6px; left: 4.5px; width: 1px; border-radius: 1px;\r\n  background: linear-gradient(180deg, rgba(239, 224, 176, 0), rgba(239, 224, 176, 0.55) 20%, rgba(239, 224, 176, 0.55) 80%, rgba(239, 224, 176, 0));\r\n  opacity: 0; transition: opacity 0.2s ease;\r\n}\r\n.rho-network-view .rn-cgrip:hover::after, .rho-network-view.rn-psizing .rn-cgrip::after { opacity: 1; }\r\n.rho-network-view.narrow .rn-cgrip, .rho-network-view.no-panel .rn-cgrip, .rho-network-view.rn-tucked .rn-cgrip { display: none; }\r\n.rho-network-view.rn-psizing { cursor: ew-resize; user-select: none; }\r\n.rho-network-view.rn-psizing * { pointer-events: none; user-select: none; }\r\n.rho-network-view.rn-psizing.rn-psizing .rn-cards, .rho-network-view.rn-psizing.rn-psizing .rn-cgrip, .rho-network-view.rn-psizing.rn-psizing .rn-box,\r\n.rho-network-view.rn-psizing.rn-psizing .rn-boxload { transition: none; }\r\n.rho-network-view .rn-loops {\r\n  position: absolute; top: 50px; left: 50%; transform: translate(-50%, -6px); z-index: 2;\r\n  display: flex; align-items: center; gap: 1px; padding: 2px 2px 2px 3px; box-sizing: border-box;\r\n  max-width: calc(100% - 2 * var(--rn-cards-w, 220px) - 80px);\r\n  border: 1px solid rgba(232, 230, 225, 0.1); border-radius: 2px; background: rgba(10, 11, 13, 0.8);\r\n  font-size: 9px; letter-spacing: 0.12em; text-transform: uppercase; white-space: nowrap;\r\n  opacity: 0; pointer-events: none; transition: opacity 0.35s ease, transform 0.35s ease;\r\n}\r\n.rho-network-view .rn-loops.on { opacity: 1; transform: translate(-50%, 0); pointer-events: auto; }\r\n.rho-network-view.narrow .rn-loops { max-width: calc(100% - 32px); }\r\n.rho-network-view .rn-loop {\r\n  display: flex; align-items: center; gap: 6px; min-width: 0; padding: 3px 1px 3px 7px; border-radius: 2px; cursor: pointer;\r\n  color: #b9b6ae; transition: background 0.2s ease, color 0.2s ease;\r\n}\r\n.rho-network-view .rn-loop::before {\r\n  content: ''; flex: none; width: 4px; height: 4px; border-radius: 50%; background: #efe0b0;\r\n  box-shadow: 0 0 5px rgba(239, 224, 176, 0.7); animation: rn-loop-breathe 2.6s ease-in-out infinite alternate;\r\n}\r\n.rho-network-view .rn-loop:nth-child(3)::before { animation-delay: -0.9s; }\r\n.rho-network-view .rn-loop:nth-child(4)::before { animation-delay: -1.7s; }\r\n.rho-network-view .rn-loops-head {\r\n  flex: none; padding: 3px 8px 3px 5px; margin-right: 1px; border-right: 1px solid rgba(232, 230, 225, 0.1);\r\n  color: rgba(239, 224, 176, 0.62); letter-spacing: 0.2em; cursor: default;\r\n}\r\n@keyframes rn-loop-breathe { from { opacity: 0.45; } to { opacity: 1; } }\r\n.rho-network-view .rn-loop:hover { background: rgba(239, 224, 176, 0.07); color: #f4f1ea; }\r\n.rho-network-view .rn-loop-name { overflow: hidden; text-overflow: ellipsis; max-width: 130px; transition: opacity 0.2s; }\r\n.rho-network-view .rn-loop-n { flex: none; color: #55585e; }\r\n.rho-network-view .rn-loop-x {\r\n  position: relative; flex: none; padding: 1px 4px; font-size: 8px; color: #55585e; opacity: 0; transition: opacity 0.2s ease, color 0.2s ease;\r\n}\r\n.rho-network-view .rn-loop:hover .rn-loop-x, .rho-network-view .rn-loop-x.holding { opacity: 1; }\r\n.rho-network-view .rn-loop-x:hover, .rho-network-view .rn-loop-x.holding { color: #efe0b0; }\r\n.rho-network-view .rn-loop-x::after {\r\n  content: ''; position: absolute; left: 2px; right: 2px; bottom: -1px; height: 1px; background: #efe0b0;\r\n  transform: scaleX(0); transform-origin: left; transition: transform 0.25s ease;\r\n}\r\n.rho-network-view .rn-loop-x.holding::after { transform: scaleX(1); transition: transform 0.9s linear; }\r\n.rho-network-view .rn-loop.going .rn-loop-name { opacity: 0.4; transition: opacity 0.9s linear; }\r\n.rho-network-view.rn-paper .rn-loops { background: rgba(19, 15, 6, 0.82); }\r\n.rho-network-view .rn-box li.rn-loopflash { animation: rn-loopflash 2.2s ease-out; border-radius: 2px; }\r\n@keyframes rn-loopflash { 0%, 25% { background: rgba(239, 224, 176, 0.16); } 100% { background: rgba(239, 224, 176, 0); } }\r\n.rho-network-view .rn-card {\r\n  flex: none; padding: 10px 14px 6px; box-sizing: border-box;\r\n  border: 1px solid rgba(232, 230, 225, 0.14); border-radius: 2px;\r\n  background: rgba(10, 11, 13, 0.88);\r\n  font-size: 10px; letter-spacing: 0.1em; text-transform: uppercase; color: #85878b;\r\n}\r\n.rho-network-view.narrow .rn-cards { display: none; }\r\n.rho-network-view.no-panel .rn-cards { width: 26px; }\r\n.rho-network-view .rn-card {\r\n  transition: transform 0.3s cubic-bezier(0.22, 0.8, 0.3, 1), border-color 0.2s, opacity 1.2s ease var(--rn-d, 0s), translate 1.2s cubic-bezier(0.22, 0.8, 0.3, 1) var(--rn-d, 0s);\r\n  user-select: none;\r\n}\r\n.rho-network-view.rn-dawn .rn-card, .rho-network-view .rn-card.rn-new { opacity: 0; translate: -12px 0; }\r\n.rho-network-view .rn-card.rn-new { transition: none; }\r\n.rho-network-view .rn-card.lifted {\r\n  transition: none; position: relative; z-index: 2; cursor: grabbing;\r\n  border-color: rgba(239, 224, 176, 0.35); background: rgba(14, 15, 18, 0.92);\r\n}\r\n.rho-network-view .rn-cards.sorting .rn-card { cursor: grabbing; }\r\n.rho-network-view .rn-add {\r\n  flex: none; height: 22px; display: flex; align-items: center; justify-content: center; box-sizing: border-box;\r\n  border: 1px solid rgba(232, 230, 225, 0.07); border-radius: 2px; background: rgba(10, 11, 13, 0.5);\r\n  color: #55585e; font-size: 13px; line-height: 1; cursor: pointer; transition: color 0.2s, border-color 0.2s;\r\n}\r\n.rho-network-view .rn-add:hover { color: #efe0b0; border-color: rgba(239, 224, 176, 0.3); }\r\n.rho-network-view .rn-cfoot { flex: none; display: flex; gap: 4px; }\r\n.rho-network-view .rn-cfoot .rn-add { flex: 1 1 auto; }\r\n.rho-network-view .rn-cfoot .rn-tuckbtn { flex: 0 0 22px; font-size: 12px; }\r\n.rho-network-view.no-panel .rn-tuckbtn { display: none; }\r\n.rho-network-view.rn-tucked .rn-cards { width: 26px; }\r\n.rho-network-view.rn-tucked .rn-cards > .rn-card, .rho-network-view.rn-tucked .rn-cfoot .rn-add:not(.rn-tuckbtn) { display: none; }\r\n.rho-network-view.rn-tucked .rn-cfoot .rn-tuckbtn { flex: 1 1 auto; }\r\n.rho-network-view .rn-head .rn-hname { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; min-width: 0; margin-right: 8px; }\r\n.rho-network-view .rn-head .rn-hname.go { cursor: pointer; transition: color 0.2s; }\r\n.rho-network-view .rn-head .rn-hname.go:hover { color: #efe0b0; }\r\n.rho-network-view .rn-head > span:last-child:not(.rn-hname) { flex: none; }\r\n.rho-network-view .rn-head > span:not(.rn-hname) { flex: none; }\r\n.rho-network-view .rn-head .rn-hname { order: -2; }\r\n.rn-wglide { scroll-behavior: auto; }\r\n.rho-network-view .rn-base.rn-base-off { display: none; }\r\n.rho-network-view.rn-chrome-off .rn-live, .rho-network-view.rn-chrome-off .rn-helpbtn, .rho-network-view.rn-chrome-off .rn-pver { display: none; }\r\n.rho-network-view .rn-qtogs { display: flex; align-items: center; gap: 14px; }\r\n.rho-network-view.rn-chrome-off .rn-qtogs { display: none; }\r\n.rho-network-view .rn-top, .rho-network-view .rn-base, .rho-network-view .rn-cfoot { transition: opacity 1.2s ease var(--rn-d, 0s); }\r\n.rho-network-view.rn-dawn .rn-top, .rho-network-view.rn-dawn .rn-base, .rho-network-view.rn-dawn .rn-cfoot,\r\n.rho-network-view.rn-dawn .rn-loops.on, .rho-network-view.rn-dawn .rn-cgrip { opacity: 0; }\r\n.rho-network-view .rn-kv span { min-width: 0; }\r\n.rho-network-view .rn-wnote {\r\n  max-height: 168px; overflow: hidden; margin: 2px 0 6px; padding-top: 6px; border-top: 1px solid rgba(232, 230, 225, 0.075);\r\n  font-family: var(--font-text); font-size: 11.5px; line-height: 1.5; letter-spacing: normal; text-transform: none; color: #b9b6ae;\r\n  --text-normal: #b9b6ae; --text-muted: #85878b; --text-faint: #6b6e74; --text-accent: #9cc8f0;\r\n  --link-color: #9cc8f0; --link-color-hover: #c4ddf5; --link-external-color: #9cc8f0; --link-unresolved-color: #85878b; --link-unresolved-opacity: 1;\r\n  --background-primary: transparent; --code-background: rgba(255, 255, 255, 0.06); --code-normal: #b9b6ae;\r\n  --h1-color: #e9e6df; --h2-color: #e9e6df; --h3-color: #e9e6df; --h4-color: #e9e6df; --h5-color: #e9e6df; --h6-color: #e9e6df;\r\n  --bold-color: #e9e6df; --list-marker-color: #6b6e74; --checkbox-border-color: #6b6e74; --hr-color: rgba(232, 230, 225, 0.1);\r\n}\r\n.rho-network-view .rn-wnote { position: relative; }\r\n.rho-network-view .rn-wnote.long::after {\r\n  content: ''; position: absolute; left: 0; right: 0; bottom: 0; height: 32%; pointer-events: none;\r\n  background: linear-gradient(rgba(10, 11, 13, 0), rgba(10, 11, 13, 0.94));\r\n}\r\n.rho-network-view .rn-wnote > :first-child { margin-top: 0; }\r\n.rho-network-view .rn-wnote h1, .rho-network-view .rn-wnote h2, .rho-network-view .rn-wnote h3,\r\n.rho-network-view .rn-wnote h4, .rho-network-view .rn-wnote h5, .rho-network-view .rn-wnote h6 { font-size: 12px; margin: 8px 0 3px; letter-spacing: 0.02em; }\r\n.rho-network-view .rn-wnote p, .rho-network-view .rn-wnote ul, .rho-network-view .rn-wnote ol { margin: 0 0 5px; }\r\n.rho-network-view .rn-wnote ul, .rho-network-view .rn-wnote ol { padding-left: 16px; }\r\n.rho-network-view .rn-wnote a { color: #9cc8f0; text-decoration: none; }\r\n.rho-network-view .rn-wnote img { max-width: 100%; }\r\n.rho-network-view .rn-head { display: flex; justify-content: space-between; margin-bottom: 6px; color: #b9b6ae; letter-spacing: 0.16em; }\r\n.rho-network-view .rn-head .ok { color: #8fd9b6; }\r\n.rho-network-view .rn-head .warm { color: #efe0b0; }\r\n.rho-network-view .rn-head .hot { color: #e88b7a; }\r\n.rho-network-view .rn-head .calm { color: #b9b6ae; }\r\n.rho-network-view .rn-head .num { color: #efe0b0; letter-spacing: 0.04em; }\r\n.rho-network-view .rn-head .rn-ver { margin-left: 6px; color: #6b6e74; font-size: 8.5px; letter-spacing: 0.06em; cursor: default; }\r\n.rho-network-view .rn-foot { padding: 6px 0 3px; border-top: 1px solid rgba(232, 230, 225, 0.075); color: #55585e; font-size: 8.5px; letter-spacing: 0.1em; }\r\n.rho-network-view .rn-spark { display: block; margin: 6px 0 4px; }\r\n.rho-network-view .rn-kv.click { cursor: pointer; }\r\n.rho-network-view .rn-kv.click span { text-transform: none; letter-spacing: 0.04em; }\r\n.rho-network-view .rn-kv.click:hover b, .rho-network-view .rn-kv.click:hover span { color: #f4efe2; }\r\n.rho-network-view .rn-kv b { transition: color 0.28s ease; }\r\n.rho-network-view .rn-kv span { transition: color 0.28s ease; }\r\n.rho-network-view .rn-kv { transition: background-color 0.7s ease; }\r\n.rho-network-view .rn-kv.flash { background: rgba(239, 224, 176, 0.1); transition: background-color 0.12s ease; }\r\n.rho-network-view .rn-kv span { overflow: hidden; text-overflow: ellipsis; }\r\n.rho-network-view .rn-kv b.salmon { color: #e88b7a; }\r\n.rho-network-view > canvas.pointing { cursor: pointer; }\r\n.rho-network-view .rn-toast {\r\n  position: absolute; left: 50%; bottom: 74px; transform: translateX(-50%); padding: 6px 12px; pointer-events: none;\r\n  border: 1px solid rgba(239, 224, 176, 0.35); border-radius: 2px; background: rgba(10, 11, 13, 0.9);\r\n  color: #efe0b0; font-size: 10px; letter-spacing: 0.14em; text-transform: uppercase;\r\n  opacity: 0; transition: opacity 0.35s ease, margin-bottom 0.45s cubic-bezier(0.2, 0.7, 0.2, 1);\r\n  margin-bottom: -4px;\r\n}\r\n.rho-network-view .rn-toast.show { opacity: 1; margin-bottom: 0; }\r\n.rho-network-view .rn-kv {\r\n  display: flex; justify-content: space-between; align-items: baseline; gap: 10px; padding: 7px 0;\r\n  border-top: 1px solid rgba(232, 230, 225, 0.075);\r\n}\r\n.rho-network-view .rn-kv span { white-space: nowrap; }\r\n.rho-network-view .rn-kv b {\r\n  font-weight: 500; font-size: 12.5px; letter-spacing: 0.02em; color: #e9e6df; text-transform: none; text-align: right;\r\n}\r\n.rho-network-view .rn-kv b.sand { color: #efe0b0; }\r\n.rho-network-view .rn-kv b.mint { color: #8fd9b6; }\r\n.rho-network-view .rn-card.down .rn-kv b { color: #55585e; }\r\n.rho-network-view .rn-box {\r\n  position: absolute; top: 54px; left: calc(var(--rn-cards-w, 220px) + 32px); display: none; flex-direction: column; box-sizing: border-box;\r\n  border: 1px solid rgba(232, 230, 225, 0.16); border-radius: 2px;\r\n  background: rgba(10, 11, 13, 0.86);\r\n  --text-normal: #e9e6df; --text-muted: #b9b6ae; --text-faint: #85878b; --text-accent: #9cc8f0; --text-accent-hover: #c4ddf5;\r\n  --link-color: #9cc8f0; --link-color-hover: #c4ddf5; --link-external-color: #9cc8f0; --link-external-color-hover: #c4ddf5;\r\n  --link-unresolved-color: #85878b; --link-unresolved-opacity: 1;\r\n  --background-primary: transparent; --background-primary-alt: rgba(255, 255, 255, 0.04);\r\n  --background-secondary: rgba(255, 255, 255, 0.05); --background-modifier-border: rgba(232, 230, 225, 0.14);\r\n  --code-background: rgba(255, 255, 255, 0.06); --code-normal: #e9e6df;\r\n  --blockquote-border-color: rgba(232, 230, 225, 0.28); --hr-color: rgba(232, 230, 225, 0.12);\r\n  --table-border-color: rgba(232, 230, 225, 0.14); --table-header-background: rgba(255, 255, 255, 0.04);\r\n  --h1-color: #e9e6df; --h2-color: #e9e6df; --h3-color: #e9e6df; --h4-color: #e9e6df; --h5-color: #e9e6df; --h6-color: #e9e6df;\r\n  --bold-color: #ffffff; --italic-color: #e9e6df; --list-marker-color: #85878b; --checkbox-border-color: #85878b;\r\n  --tag-color: #d9c99a; --text-highlight-bg: rgba(239, 224, 176, 0.18);\r\n  color: var(--text-normal);\r\n}\r\n.rho-network-view.no-panel .rn-box, .rho-network-view.rn-tucked .rn-box { left: 54px; }\r\n.rho-network-view .rn-box { transition: left 0.25s ease; }\r\n.rho-network-view.narrow .rn-box { left: 16px; }\r\n.rho-network-view .rn-box.open { display: flex; }\r\n.rho-network-view .rn-box.rn-pin { display: flex; animation: none; transition: left 0.25s ease, opacity 0.22s ease, transform 0.22s ease; }\r\n.rho-network-view .rn-box.rn-pin.rn-pin-out { opacity: 0; transform: translateY(8px); pointer-events: none; }\r\n.rho-network-view .rn-box.rn-warm { display: flex; transform: translateX(-300vw); }\r\n.rho-network-view .rn-box.resizing { user-select: none; }\r\n.rho-network-view .rn-box.open { animation: rn-box-in 0.24s cubic-bezier(0.2, 0.7, 0.2, 1); }\r\n@keyframes rn-box-in { from { opacity: 0; transform: translateY(8px); } }\r\n.rho-network-view .rn-box.rn-glide { transition: left 0.25s ease, width 0.28s cubic-bezier(0.2, 0.7, 0.2, 1), height 0.28s cubic-bezier(0.2, 0.7, 0.2, 1); }\r\n.rho-network-view .rn-box-body { transition: opacity 0.22s ease; }\r\n.rho-network-view .rn-box-body.rn-fresh { opacity: 0; transition: none; }\r\n.rho-network-view .rn-box.rn-loading .rn-box-body { opacity: 0.3; transition: opacity 0.22s ease; }\r\n.rho-network-view .rn-box-bar { position: relative; overflow: hidden; }\r\n.rho-network-view .rn-box.rn-loading .rn-box-bar::after {\r\n  content: ''; position: absolute; left: 0; bottom: 0; width: 34%; height: 1px;\r\n  background: linear-gradient(90deg, rgba(239, 224, 176, 0), rgba(239, 224, 176, 0.8), rgba(239, 224, 176, 0));\r\n  animation: rn-box-sweep 1.05s ease-in-out 0.09s infinite backwards;\r\n}\r\n@keyframes rn-box-sweep { from { transform: translateX(-100%); } to { transform: translateX(300%); } }\r\n.rho-network-view .rn-boxload {\r\n  position: absolute; top: 54px; left: calc(var(--rn-cards-w, 220px) + 32px); box-sizing: border-box; min-width: 220px; max-width: 420px; padding: 9px 14px;\r\n  border: 1px solid rgba(232, 230, 225, 0.14); border-radius: 2px; background: rgba(10, 11, 13, 0.88);\r\n  overflow: hidden; pointer-events: none; opacity: 0; transition: opacity 0.18s ease;\r\n}\r\n.rho-network-view .rn-boxload.on { opacity: 1; transition: opacity 0.18s ease; }\r\n.rho-network-view .rn-boxload-name { font-size: 10.5px; letter-spacing: 0.16em; text-transform: uppercase; color: #e9e6df; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }\r\n.rho-network-view .rn-boxload::after {\r\n  content: ''; position: absolute; left: 0; bottom: 0; width: 34%; height: 1px;\r\n  background: linear-gradient(90deg, rgba(239, 224, 176, 0), rgba(239, 224, 176, 0.8), rgba(239, 224, 176, 0));\r\n  animation: rn-box-sweep 1.05s ease-in-out 0.09s infinite backwards;\r\n}\r\n.rho-network-view.rn-paper .rn-boxload { background: rgba(19, 15, 6, 0.82); }\r\n.rho-network-view .rn-stage { position: absolute; left: -10000px; top: 0; width: 700px; visibility: hidden; pointer-events: none; }\r\n.rho-network-view .rn-chart { margin: 0.6em 0; }\r\n.rho-network-view .rn-chart svg, .rho-network-view .rn-measure { font-family: var(--font-mermaid, var(--font-text)); }\r\n.rho-network-view .rn-measure { width: 10px; height: 10px; }\r\n.rho-network-view .rn-chart-wait {\r\n  min-height: 190px; display: flex; align-items: center; justify-content: center; box-sizing: border-box;\r\n  border: 1px solid rgba(239, 224, 176, 0.1); border-radius: 3px; background: rgba(239, 224, 176, 0.03);\r\n  animation: rn-chart-breathe 1.7s ease-in-out infinite;\r\n}\r\n.rho-network-view .rn-chart-cap { font-size: 10.5px; letter-spacing: 0.16em; text-transform: uppercase; color: rgba(233, 230, 223, 0.5); }\r\n@keyframes rn-chart-breathe { 0%, 100% { opacity: 0.5; } 50% { opacity: 1; } }\r\n.rho-network-view .rn-box-body pre.rn-chart-code { display: none; }\r\n.rho-network-view .rn-boot {\r\n  position: absolute; inset: 0; z-index: 60; background: var(--rn-boot-bg, #040405); pointer-events: none; overflow: hidden;\r\n  display: flex; align-items: center; justify-content: center; transition: opacity 0.9s ease 0.15s;\r\n}\r\n.rho-network-view .rn-boot-sky { position: absolute; left: 50%; top: 50%; width: 0; height: 0; animation: rn-boot-fade 1.6s ease-out both; }\r\n.rho-network-view .rn-boot-stars { position: absolute; width: 1px; height: 1px; border-radius: 50%; animation: rn-boot-twinkle 3.6s ease-in-out infinite alternate; }\r\n.rho-network-view .rn-boot-stars.s1 { animation-duration: 4.8s; animation-delay: -1.7s; }\r\n.rho-network-view .rn-boot-stars.s2 { animation-duration: 6s; animation-delay: -3.1s; }\r\n@keyframes rn-boot-twinkle { from { opacity: 0.3; } to { opacity: 1; } }\r\n@keyframes rn-boot-fade { from { opacity: 0; } }\r\n.rho-network-view .rn-boot-scene {\r\n  position: relative; width: 340px; height: 340px; perspective: 900px;\r\n  animation: rn-boot-fade 1.1s ease-out both; transition: transform 1.05s cubic-bezier(0.55, 0, 0.8, 0.2);\r\n}\r\n.rho-network-view .rn-boot-plane { position: absolute; inset: 0; transform: rotateX(72deg); transform-style: preserve-3d; }\r\n.rho-network-view .rn-boot-path, .rho-network-view .rn-boot-ring { position: absolute; left: 50%; top: 50%; border-radius: 50%; }\r\n.rho-network-view .rn-boot-path { border: 1px solid rgba(232, 230, 225, 0.1); transform: translate(-50%, -50%); }\r\n.rho-network-view .rn-boot-ring {\r\n  box-sizing: border-box; border: 1.8px solid transparent;\r\n  border-top-color: rgba(239, 224, 176, 0.8); border-left-color: rgba(239, 224, 176, 0.22);\r\n  animation: rn-boot-spin 3s linear infinite;\r\n}\r\n.rho-network-view .rn-boot-ring::after {\r\n  content: \"\"; position: absolute; left: 85.36%; top: 14.64%; width: 3px; height: 3px; margin: -1.5px 0 0 -1.5px; border-radius: 50%;\r\n  background: #fff4d6; box-shadow: 0 0 6px 2px rgba(239, 224, 176, 0.55), 0 0 16px 5px rgba(239, 224, 176, 0.14);\r\n}\r\n@keyframes rn-boot-spin { from { transform: translate(-50%, -50%) rotate(0deg); } to { transform: translate(-50%, -50%) rotate(360deg); } }\r\n.rho-network-view .rn-boot-path.p1, .rho-network-view .rn-boot-ring.r1 { width: 110px; height: 110px; }\r\n.rho-network-view .rn-boot-path.p2, .rho-network-view .rn-boot-ring.r2 { width: 200px; height: 200px; }\r\n.rho-network-view .rn-boot-path.p3, .rho-network-view .rn-boot-ring.r3 { width: 320px; height: 320px; }\r\n.rho-network-view .rn-boot-ring.r1 { animation-duration: 2.6s; }\r\n.rho-network-view .rn-boot-ring.r2 { animation-duration: 4.4s; animation-delay: -1.3s; }\r\n.rho-network-view .rn-boot-ring.r3 { animation-duration: 7.2s; animation-delay: -4s; }\r\n.rho-network-view .rn-boot-core {\r\n  position: absolute; left: 50%; top: 50%; width: 9px; height: 9px; margin: -4.5px 0 0 -4.5px; border-radius: 50%;\r\n  background: radial-gradient(circle, #fff8e6 0 35%, rgba(239, 224, 176, 0.55) 60%, rgba(239, 224, 176, 0) 100%);\r\n  box-shadow: 0 0 18px 6px rgba(239, 224, 176, 0.16), 0 0 60px 22px rgba(239, 224, 176, 0.06);\r\n  animation: rn-boot-breathe 2.8s ease-in-out infinite alternate;\r\n}\r\n@keyframes rn-boot-breathe { from { transform: scale(0.85); opacity: 0.75; } to { transform: scale(1.15); opacity: 1; } }\r\n.rho-network-view .rn-boot-name {\r\n  position: absolute; left: 0; right: 0; top: calc(50% + 120px); text-align: center;\r\n  font-family: var(--font-monospace); font-size: 9.5px; letter-spacing: 0.32em; text-transform: uppercase; color: #6b6e74;\r\n  animation: rn-boot-fade 1.4s ease-out 0.3s both;\r\n}\r\n.rho-network-view .rn-boot.out { opacity: 0; }\r\n.rho-network-view .rn-boot.out .rn-boot-scene { transform: scale(3.2); }\r\n.rho-network-view .rn-box-bar {\r\n  display: flex; align-items: center; gap: 10px; padding: 8px 10px 8px 16px;\r\n  border-bottom: 1px solid rgba(232, 230, 225, 0.075);\r\n}\r\n.rho-network-view .rn-box-title { font-size: 10.5px; letter-spacing: 0.16em; text-transform: uppercase; color: #e9e6df; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; max-width: 55%; }\r\n.rho-network-view .rn-box-path { flex: 1; font-size: 8.5px; letter-spacing: 0.14em; color: #6b6e74; text-transform: uppercase; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }\r\n.rho-network-view .rn-btn {\r\n  height: auto; padding: 3px 8px; margin: 0; border-radius: 2px; cursor: pointer;\r\n  background: transparent; border: 1px solid rgba(232, 230, 225, 0.18); box-shadow: none;\r\n  color: #b9b6ae; font-family: var(--font-monospace); font-size: 9.5px; letter-spacing: 0.14em;\r\n}\r\n.rho-network-view .rn-btn:hover { color: #ffffff; border-color: rgba(232, 230, 225, 0.4); background: rgba(255, 255, 255, 0.05); }\r\n.rho-network-view .rn-btn.on { color: #efe0b0; border-color: rgba(239, 224, 176, 0.6); background: rgba(239, 224, 176, 0.13); }\r\n.rho-network-view .rn-btn.on:hover { color: #fff4d6; border-color: rgba(239, 224, 176, 0.85); background: rgba(239, 224, 176, 0.2); }\r\n.rho-network-view .rn-editwrap { position: relative; margin-top: 10px; min-height: calc(100% - 10px); }\r\n.rho-network-view .rn-editpaint, .rho-network-view textarea.rn-edit {\r\n  display: block; box-sizing: border-box; margin: 0; padding: 0; border: none;\r\n  font-family: var(--font-text); font-size: 13.5px; font-weight: 400; line-height: 1.6; letter-spacing: normal; tab-size: 4;\r\n  font-kerning: none; font-variant-ligatures: none; white-space: pre-wrap; overflow-wrap: break-word; word-break: normal;\r\n}\r\n.rho-network-view .rn-editpaint { color: #e9e6df; pointer-events: none; }\r\n.rho-network-view textarea.rn-edit {\r\n  position: absolute; left: 0; top: 0; width: 100%; height: 100%; overflow: hidden;\r\n  background: transparent; outline: none; box-shadow: none; resize: none; color: transparent; caret-color: #efe0b0;\r\n}\r\n.rho-network-view textarea.rn-edit:focus { border: none; outline: none; box-shadow: none; background: transparent; }\r\n.rho-network-view textarea.rn-edit::selection { color: transparent; background: rgba(239, 224, 176, 0.24); }\r\n.rho-network-view .rn-editpaint .m { color: rgba(232, 230, 225, 0.3); }\r\n.rho-network-view .rn-editpaint .h1 { color: var(--h1-color); }\r\n.rho-network-view .rn-editpaint .h2 { color: var(--h2-color); }\r\n.rho-network-view .rn-editpaint .h3 { color: var(--h3-color); }\r\n.rho-network-view .rn-editpaint .ln { color: var(--link-color); }\r\n.rho-network-view .rn-editpaint .b { color: var(--bold-color); }\r\n.rho-network-view .rn-editpaint .tg { color: var(--tag-color); }\r\n.rho-network-view .rn-editpaint .hl { background: var(--text-highlight-bg); }\r\n.rho-network-view .rn-editpaint .q { color: var(--text-muted); }\r\n.rho-network-view .rn-editpaint .li { color: var(--list-marker-color); }\r\n.rho-network-view .rn-editpaint .cd { color: #c9bf9f; }\r\n.rho-network-view .rn-editpaint .fm { color: #6b6e74; }\r\n.rho-network-view .rn-box-body {\r\n  flex: 1; min-height: 0; overflow: auto; padding: 2px 20px 18px;\r\n  font-family: var(--font-text); font-size: 14px; line-height: 1.55; letter-spacing: normal; user-select: text;\r\n}\r\n.rho-network-view .rn-box-body > :first-child { margin-top: 10px; }\r\n.rho-network-view .rn-grave { display: flex; flex-direction: column; }\r\n.rho-network-view .rn-grave-row { display: flex; gap: 12px; align-items: baseline; padding: 7px 2px; border-bottom: 1px solid rgba(232, 230, 225, 0.07); cursor: pointer; }\r\n.rho-network-view .rn-grave-row b { color: #e9e6df; font-weight: 600; min-width: 110px; }\r\n.rho-network-view .rn-grave-row span { color: #85878b; font-family: var(--font-monospace); font-size: 11.5px; }\r\n.rho-network-view .rn-grave-row:hover b { color: #efe0b0; }\r\n.rho-network-view .rn-grave-row:hover span { color: #b9b6ae; }\r\n.rho-network-view .rn-grip { position: absolute; z-index: 2; }\r\n.rho-network-view .rn-grip-x { top: 0; bottom: 10px; right: -5px; width: 10px; cursor: ew-resize; }\r\n.rho-network-view .rn-grip-y { left: 0; right: 10px; bottom: -5px; height: 10px; cursor: ns-resize; }\r\n.rho-network-view .rn-grip-xy { right: -5px; bottom: -5px; width: 14px; height: 14px; cursor: nwse-resize; }\r\n.rho-network-view .rn-grip-l { top: 0; bottom: 10px; left: -5px; width: 10px; cursor: ew-resize; }\r\n.rho-network-view .rn-box.resizing { transition: none; }\r\n.rho-network-view .rn-box.rn-measure-w .rn-box-body { width: max-content; }\r\n.rho-network-view .rn-box.rn-measure-h { height: 0; transition: none; }\r\n.rho-network-view .rn-grip-x::after, .rho-network-view .rn-grip-l::after {\r\n  content: ''; position: absolute; left: 4px; top: 50%; width: 2px; height: 28px; margin-top: -14px;\r\n  border-radius: 1px; background: rgba(232, 230, 225, 0.2);\r\n}\r\n.rho-network-view .rn-grip-xy::after {\r\n  content: ''; position: absolute; left: 1px; top: 1px; width: 7px; height: 7px;\r\n  border-right: 1px solid rgba(232, 230, 225, 0.3); border-bottom: 1px solid rgba(232, 230, 225, 0.3);\r\n}\r\n.rho-network-view .rn-box:hover .rn-grip-x::after, .rho-network-view .rn-box.resizing .rn-grip-x::after,\r\n.rho-network-view .rn-box:hover .rn-grip-l::after, .rho-network-view .rn-box.resizing .rn-grip-l::after { background: rgba(232, 230, 225, 0.45); }\r\n.rho-network-view .rn-base {\r\n  position: absolute; left: 0; right: 0; bottom: 12px; display: flex; flex-direction: column; align-items: center; gap: 7px; pointer-events: none;\r\n}\r\n.rho-network-view .rn-motto { color: #85878b; font-size: 11px; letter-spacing: 0.04em; line-height: 1.2; text-align: center; font-family: var(--font-interface); }\r\n.rho-network-view .rn-hint {\r\n  display: flex; flex-wrap: wrap; justify-content: center; gap: 4px 18px; max-width: 1600px; padding: 0 24px; box-sizing: border-box;\r\n  color: #4f5258; font-size: 9.5px; letter-spacing: 0.16em; line-height: 1.3;\r\n}\r\n.rho-network-view .rn-hint > span { white-space: nowrap; }\r\n.rho-network-view .rn-hint .rn-k { color: #7c7f85; }\r\n.rho-network-view .rn-hint .rn-hint-tog { pointer-events: auto; cursor: pointer; color: #3e4146; transition: color 0.2s ease; }\r\n.rho-network-view .rn-hint .rn-hint-tog:hover { color: #efe0b0; }\r\n.rho-network-view .rn-hint.rn-hint-off .rn-hint-tog { color: #34373b; }\r\n.rn-exp { display: inline-block; margin-left: 8px; padding: 1px 5px; border: 1px solid rgba(232, 230, 225, 0.14); border-radius: 3px; color: #55585e; font-style: normal; font-size: 8.5px; letter-spacing: 0.14em; line-height: 1.3; vertical-align: 1px; font-weight: 500; }\r\n.rho-network-view.rn-paper .rn-hint .rn-hint-tog { color: #a8abb1; }\r\n.rho-network-view .rn-tip {\r\n  position: absolute; display: none; pointer-events: none; max-width: 250px; padding: 8px 10px;\r\n  border: 1px solid rgba(232, 230, 225, 0.18); border-radius: 2px; background: rgba(10, 11, 13, 0.92);\r\n  font-size: 9.5px; letter-spacing: 0.1em; color: #85878b;\r\n}\r\n.rho-network-view .rn-tip b { display: block; margin-bottom: 4px; font-size: 12px; font-weight: 500; letter-spacing: 0.02em; color: #e9e6df; }\r\n.rho-network-view .rn-tip .rn-tip-text {\r\n  margin-top: 7px; padding-top: 7px; border-top: 1px solid rgba(232, 230, 225, 0.075);\r\n  font-family: var(--font-text); font-size: 11.5px; line-height: 1.45; letter-spacing: normal; text-transform: none; color: #b9b6ae;\r\n  animation: rn-tip-in 0.3s ease-out;\r\n}\r\n@keyframes rn-tip-in { from { opacity: 0; } to { opacity: 1; } }\r\n.workspace-leaf-content .rho-network-view.rn-look .rn-top, .workspace-leaf-content .rho-network-view.rn-look .rn-cards,\r\n.workspace-leaf-content .rho-network-view.rn-look .rn-box, .workspace-leaf-content .rho-network-view.rn-look .rn-boxload, .workspace-leaf-content .rho-network-view.rn-look .rn-base,\r\n.workspace-leaf-content .rho-network-view.rn-look .rn-tip,\r\n.workspace-leaf-content .rho-network-view.rn-look .rn-toast, .workspace-leaf-content .rho-network-view.rn-look .rn-gear,\r\n.workspace-leaf-content .rho-network-view.rn-look .rn-legend, .workspace-leaf-content .rho-network-view.rn-look .rn-cgrip,\r\n.workspace-leaf-content .rho-network-view.rn-look .rn-loops,\r\n.workspace-leaf-content .rho-network-view.rn-look .rn-welcome, .workspace-leaf-content .rho-network-view.rn-look .rn-help { display: none; }\r\n.rho-network-view .rn-lookout { display: none; }\r\n.rho-network-view.rn-look .rn-lookout {\r\n  display: block; position: absolute; top: 14px; right: 16px; z-index: 6; padding: 4px 9px; cursor: pointer; user-select: none;\r\n  font-size: 9px; letter-spacing: 0.16em; color: #85878b; border: 1px solid rgba(232, 230, 225, 0.14); border-radius: 2px;\r\n  background: rgba(10, 11, 13, 0.5); opacity: 0; transition: opacity 0.8s, color 0.2s, border-color 0.2s;\r\n}\r\n.rho-network-view.rn-look.rn-stir .rn-lookout, .rho-network-view.rn-look .rn-lookout:hover { opacity: 1; transition: opacity 0.25s, color 0.2s, border-color 0.2s; }\r\n.rho-network-view.rn-look .rn-lookout:hover { color: #efe0b0; border-color: rgba(239, 224, 176, 0.4); }\r\n.rho-network-view.rn-look:not(.rn-stir) > canvas { cursor: none; }\r\n.rho-network-view.rn-look.rn-tour > canvas { cursor: default; }\r\n.rho-network-view.rn-look.rn-tour.rn-tour-still > canvas { cursor: none; }\r\n.rho-network-view.rn-look.rn-tour .rn-lookout { display: none; }\r\n.rho-network-view .rn-gearbtn { pointer-events: auto; cursor: pointer; font-size: 13px; line-height: 1; padding: 2px; color: #55585e; transition: color 0.2s; }\r\n.rho-network-view .rn-gearbtn:hover, .rho-network-view .rn-gearbtn.on { color: #efe0b0; }\r\n.rho-network-view .rn-gear {\r\n  position: absolute; top: 48px; right: 16px; z-index: 5; width: 264px; max-height: calc(100% - 118px); box-sizing: border-box;\r\n  display: flex; flex-direction: column; overflow: hidden; padding: 10px 14px 12px;\r\n  border: 1px solid rgba(232, 230, 225, 0.14); border-radius: 2px; background: rgba(10, 11, 13, 0.9);\r\n  font-size: 10px; letter-spacing: 0.1em; color: #85878b; animation: rn-tip-in 0.25s ease-out;\r\n}\r\n.rho-network-view .rn-gear-head { display: flex; justify-content: space-between; align-items: center; color: #b9b6ae; letter-spacing: 0.2em; }\r\n.rho-network-view .rn-gear-x { cursor: pointer; color: #55585e; transition: color 0.2s; }\r\n.rho-network-view .rn-gear-x:hover { color: #efe0b0; }\r\n.rho-network-view .rn-gsec { margin: 14px 0 2px; font-size: 9px; letter-spacing: 0.22em; text-transform: uppercase; color: #55585e; }\r\n.rho-network-view .rn-gtabs { flex: none; display: flex; gap: 16px; margin: 10px 0 0; }\r\n.rho-network-view .rn-gbody { position: relative; flex: 1 1 auto; min-height: 0; overflow-y: hidden; }\r\n.rho-network-view .rn-gdiv { display: flex; align-items: center; gap: 10px; margin: 22px 0 6px; font-size: 9px; letter-spacing: 0.22em; text-transform: uppercase; color: rgba(239, 224, 176, 0.62); }\r\n.rho-network-view .rn-gdiv::after { content: ''; flex: 1; height: 1px; background: linear-gradient(90deg, rgba(239, 224, 176, 0.3), rgba(239, 224, 176, 0)); }\r\n.rho-network-view .rn-gtab {\r\n  padding-bottom: 3px; border-bottom: 1px solid transparent; cursor: pointer; font-size: 9px; letter-spacing: 0.22em; text-transform: uppercase; color: #55585e;\r\n  transition: color 0.2s, border-color 0.2s;\r\n}\r\n.rho-network-view .rn-gtab:hover { color: #e9e6df; }\r\n.rho-network-view .rn-gtab.on { color: #efe0b0; border-bottom-color: rgba(239, 224, 176, 0.4); }\r\n.rn-stabs { position: sticky; top: 0; z-index: 2; display: flex; gap: 4px; margin: 0 0 18px; background: var(--background-primary); border-bottom: 1px solid var(--background-modifier-border); }\r\n.rho-network-view .rn-gfind {\r\n  flex: none; margin: 10px 0 2px; padding: 5px 9px; width: 100%; box-sizing: border-box; height: auto; border: 1px solid rgba(232, 230, 225, 0.1); border-radius: 4px;\r\n  background: rgba(255, 255, 255, 0.025); color: #e9e6df; font-size: 11.5px; letter-spacing: 0.02em; box-shadow: none; outline: none; transition: border-color 0.2s;\r\n}\r\n.rho-network-view .rn-gfind::placeholder { color: #55585e; }\r\n.rho-network-view .rn-gfind:focus { border-color: rgba(239, 224, 176, 0.32); }\r\n.rho-network-view .rn-gnone, .rn-snone { margin: 18px 0; font-size: 11px; color: #55585e; }\r\n.rn-sfind { align-self: center; margin: 0 0 0 auto; width: 220px; max-width: 45%; }\r\n.vertical-tab-content .setting-item.rn-hidden, .rn-snone.rn-hidden { display: none; }\r\n.rn-stab { margin-bottom: -1px; padding: 6px 14px; border-bottom: 2px solid transparent; cursor: pointer; color: var(--text-muted); }\r\n.rn-stab:hover { color: var(--text-normal); }\r\n.rn-stab.on { color: var(--text-normal); border-bottom-color: var(--interactive-accent); }\r\n.rho-network-view .rn-grow { padding: 5px 0; }\r\n.rho-network-view .rn-glabel { display: flex; justify-content: space-between; align-items: center; text-transform: uppercase; }\r\n.rho-network-view .rn-glabel b { font-weight: normal; color: #b9b6ae; }\r\n.rho-network-view .rn-glabel .rn-greset { margin: 0 8px 0 auto; cursor: pointer; color: #55585e; font-size: 9px; line-height: 1; opacity: 0; transition: opacity 0.25s, color 0.2s; }\r\n.rho-network-view .rn-grow:hover .rn-greset { opacity: 0.4; }\r\n.rho-network-view .rn-glabel .rn-greset:hover { opacity: 1; color: #efe0b0; }\r\n.rn-quiet-reset { opacity: 0.28; transition: opacity 0.2s; }\r\n.rn-quiet-reset:hover { opacity: 0.9; }\r\n.rho-network-view .rn-glabel b.rn-gval { cursor: text; }\r\n.rho-network-view .rn-glabel b.rn-gval:hover { color: #efe0b0; }\r\n.rho-network-view .rn-glabel .rn-gnum {\r\n  width: 46px; height: auto; min-height: 0; margin: 0; padding: 0 2px; box-sizing: border-box; border: none; border-bottom: 1px solid rgba(239, 224, 176, 0.45); border-radius: 0;\r\n  background: transparent; box-shadow: none; outline: none; font: inherit; letter-spacing: inherit; text-align: right; color: #efe0b0;\r\n}\r\n.rho-network-view .rn-grange { -webkit-appearance: none; appearance: none; display: block; width: 100%; height: 14px; margin: 3px 0 0; background: transparent; cursor: pointer; }\r\n.rho-network-view .rn-grange::-webkit-slider-runnable-track { height: 2px; border-radius: 1px; background: rgba(232, 230, 225, 0.12); }\r\n.rho-network-view .rn-grange::-webkit-slider-thumb {\r\n  -webkit-appearance: none; width: 9px; height: 9px; margin-top: -3.5px; border: none; border-radius: 50%;\r\n  background: #efe0b0; box-shadow: 0 0 6px rgba(239, 224, 176, 0.35);\r\n}\r\n.rho-network-view .rn-grange:focus { outline: none; box-shadow: none; }\r\n.rho-network-view .rn-gchoice { display: flex; flex-wrap: wrap; gap: 4px; margin-top: 5px; }\r\n.rho-network-view .rn-gchoice span {\r\n  padding: 3px 7px; border: 1px solid rgba(232, 230, 225, 0.08); border-radius: 2px; cursor: pointer;\r\n  font-size: 9px; text-transform: uppercase; color: #6b6e74; transition: color 0.2s, border-color 0.2s;\r\n}\r\n.rho-network-view .rn-gchoice span:hover { color: #e9e6df; }\r\n.rho-network-view .rn-gchoice span.on { color: #efe0b0; border-color: rgba(239, 224, 176, 0.4); }\r\n.rho-network-view .rn-gtoggle { position: relative; flex: none; width: 22px; height: 11px; border-radius: 6px; background: rgba(232, 230, 225, 0.1); cursor: pointer; transition: background 0.2s; }\r\n.rho-network-view .rn-gtoggle::after { content: ''; position: absolute; top: 2px; left: 2px; width: 7px; height: 7px; border-radius: 50%; background: #6b6e74; transition: left 0.2s, background 0.2s; }\r\n.rho-network-view .rn-gtoggle.on { background: rgba(239, 224, 176, 0.22); }\r\n.rho-network-view .rn-gtoggle.on::after { left: 13px; background: #efe0b0; }\r\n.rho-network-view .rn-gbtn { flex: none; margin-left: auto; padding: 2px 8px; border-radius: 6px; font-size: 9.5px; letter-spacing: 0.06em; background: rgba(232, 230, 225, 0.08); color: #b9b2a0; cursor: pointer; transition: background 0.2s, color 0.2s; }\r\n.rho-network-view .rn-gbtn:hover { background: rgba(239, 224, 176, 0.18); color: #efe0b0; }\r\n.rn-chips { display: flex; flex-wrap: wrap; gap: 4px; }\r\n.rn-chip { display: inline-flex; align-items: center; gap: 7px; padding: 3px 7px; border-radius: 2px; white-space: nowrap; user-select: none; }\r\n.rn-chip i { font-style: normal; font-size: 0.85em; cursor: pointer; opacity: 0.55; transition: opacity 0.2s, color 0.2s; }\r\n.rn-chip i:hover { opacity: 1; }\r\n.rn-chip-add { cursor: pointer; transition: color 0.2s, border-color 0.2s; }\r\n.rho-network-view .rn-chips { margin-top: 5px; }\r\n.rho-network-view .rn-chip { border: 1px solid rgba(232, 230, 225, 0.14); font-size: 9.5px; letter-spacing: 0.06em; color: #b9b6ae; }\r\n.rho-network-view .rn-chip i:hover { color: #efe0b0; }\r\n.rho-network-view .rn-chip-add { color: #6b6e74; border-color: rgba(232, 230, 225, 0.08); text-transform: uppercase; letter-spacing: 0.12em; }\r\n.rho-network-view .rn-chip-add:hover { color: #efe0b0; border-color: rgba(239, 224, 176, 0.4); }\r\n.rn-chips-tab { justify-content: flex-end; max-width: 420px; }\r\n.rn-chips-tab .rn-chip { border: 1px solid var(--background-modifier-border); font-size: var(--font-ui-smaller); color: var(--text-normal); background: var(--background-secondary); }\r\n.rn-chips-tab .rn-chip i:hover { color: var(--text-accent); }\r\n.rn-chips-tab .rn-chip-add { color: var(--text-muted); background: transparent; }\r\n.rn-chips-tab .rn-chip-add:hover { color: var(--text-accent); border-color: var(--text-accent); }\r\n.rho-network-view.rn-paper { filter: invert(1) hue-rotate(180deg); }\r\n.rho-network-view.rn-paper canvas { filter: grayscale(1) invert(1) brightness(var(--rn-paper-lum, 0.9)) sepia(0.2) hue-rotate(180deg) invert(1); }\r\n.rho-network-view.rn-paper img, .rho-network-view.rn-paper video { filter: invert(1) hue-rotate(180deg); }\r\n.rho-network-view.rn-paper .rn-tog:not(.on):not(:hover), .rho-network-view.rn-paper .rn-gearbtn:not(.on):not(:hover) { color: #8a8d93; }\r\n.rho-network-view.rn-paper .rn-pver { color: #8f9298; }\r\n.rho-network-view.rn-paper .rn-query { border-color: rgba(232, 230, 225, 0.26); }\r\n.rho-network-view.rn-paper .rn-query:focus { border-color: rgba(var(--rn-t-acc-r), 0.35); }\r\n.rho-network-view.rn-paper .rn-query::placeholder { color: #85888e; }\r\n.rho-network-view.rn-paper .rn-motto { color: #9a9ca0; }\r\n.rho-network-view.rn-paper .rn-hint { color: #7d8086; }\r\n.rho-network-view.rn-paper .rn-hint .rn-k { color: #a8abb1; }\r\n.rho-network-view.rn-paper .rn-add:not(:hover) { color: #7d8086; border-color: rgba(232, 230, 225, 0.14); }\r\n.rho-network-view.rn-paper .rn-card, .rho-network-view.rn-paper .rn-box { background: rgba(19, 15, 6, 0.82); }\r\n.rho-network-view.rn-paper .rn-card.lifted { background: rgba(21, 17, 8, 0.92); }\r\n.rho-network-view.rn-paper .rn-gear { background: rgba(19, 15, 6, 0.86); }\r\n.rho-network-view.rn-paper .rn-query { background-color: rgba(19, 15, 6, 0.85); }\r\n.rho-network-view.rn-paper .rn-add { background: rgba(19, 15, 6, 0.5); }\r\n.rho-network-view .rn-cue {\r\n  position: absolute; bottom: 22px; left: 0; right: 0; text-align: center; pointer-events: none; opacity: 0;\r\n  color: #85878b; font-size: 9.5px; letter-spacing: 0.2em;\r\n}\r\n.rho-network-view .rn-cue.show { animation: rn-cue 3.4s ease-out forwards; }\r\n@keyframes rn-cue { 0% { opacity: 0; } 12% { opacity: 1; } 70% { opacity: 1; } 100% { opacity: 0; } }\r\n.rho-network-view .rn-shot {\r\n  position: absolute; bottom: 38px; left: 40px; z-index: 5; pointer-events: none; opacity: 0; padding-top: 11px;\r\n  color: #efe0b0; font-size: 10px; letter-spacing: 0.34em; text-shadow: 0 0 14px rgba(0, 0, 0, 0.8);\r\n}\r\n.rho-network-view .rn-shot::before { content: ''; position: absolute; top: 0; left: 0; width: 34px; height: 1px; background: rgba(239, 224, 176, 0.55); }\r\n.rho-network-view .rn-shot.show { animation: rn-shot 6.5s ease-in-out forwards; }\r\n@keyframes rn-shot { 0% { opacity: 0; transform: translateY(5px); } 14% { opacity: 0.85; transform: none; } 72% { opacity: 0.85; } 100% { opacity: 0; } }\r\n.rho-network-view .rn-legend {\r\n  position: absolute; left: 16px; bottom: 44px; min-width: 150px; max-width: 220px; padding: 9px 12px 7px; pointer-events: none;\r\n  border: 1px solid rgba(232, 230, 225, 0.1); border-radius: 2px; background: rgba(10, 11, 13, 0.8);\r\n  font-size: 9.5px; letter-spacing: 0.14em; color: #85878b; opacity: 0; visibility: hidden; transition: opacity 0.45s, visibility 0s 0.45s;\r\n}\r\n.rho-network-view .rn-legend.show { opacity: 1; visibility: visible; transition: opacity 0.35s; }\r\n.rho-network-view .rn-lg-head { margin-bottom: 6px; color: #efe0b0; letter-spacing: 0.22em; }\r\n.rho-network-view .rn-lg-row { display: flex; align-items: center; gap: 8px; padding: 2px 0; }\r\n.rho-network-view .rn-lg-row i { flex: none; width: 7px; height: 7px; border-radius: 50%; background: var(--sw, #888); box-shadow: 0 0 6px var(--sw, #888); }\r\n.rho-network-view .rn-lg-row span { flex: 1; min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }\r\n.rho-network-view .rn-lg-row b { font-weight: normal; color: #55585e; }\r\n.rho-network-view.narrow .rn-legend { display: none; }\r\n.rho-network-view .rn-legend:not(.rn-dues) { left: calc(var(--rn-cards-w, 220px) + 32px); transition: opacity 0.45s, visibility 0s 0.45s, left 0.3s ease; }\r\n.rho-network-view .rn-legend.show:not(.rn-dues) { transition: opacity 0.35s, left 0.3s ease; }\r\n.rho-network-view.rn-tucked .rn-legend:not(.rn-dues) { left: 54px; }\r\n.rho-network-view.no-panel .rn-legend:not(.rn-dues) { left: 16px; }\r\n.rho-network-view .rn-legend.rn-dues { left: auto; right: 16px; transition: opacity 0.45s, visibility 0s 0.45s, right 0.3s ease; }\r\n.rho-network-view .rn-legend.rn-dues.show { transition: opacity 0.35s, right 0.3s ease; }\r\n.rho-network-view.rn-gear-on .rn-legend.rn-dues { right: 292px; }\r\n.rho-network-view .rn-dues .rn-lg-row { pointer-events: auto; cursor: pointer; }\r\n.rho-network-view .rn-dues .rn-lg-row span { color: #a3a19b; transition: color 0.2s; }\r\n.rho-network-view .rn-dues .rn-lg-row:hover span { color: #f4f1ea; }\r\n.rho-network-view .rn-dues .rn-due-late b { color: var(--sw); }\r\n.rho-network-view .rn-due-more { padding-top: 3px; color: #55585e; }\r\n.workspace-leaf-content .view-content.rho-network-view .rn-hidden { display: none; }\r\n.rho-network-view .rn-off { visibility: hidden; }\r\n.workspace-leaf-content .rho-network-view .rn-cards .rn-snap { transition: none; }\r\n.rho-network-view .rn-tip.show { display: block; }\r\n.rn-quiet-reset.rn-off { visibility: hidden; }\r\n.setting-item-control input.rn-setting-num { width: 64px; text-align: right; }\r\n.rho-network-view .rn-error {\r\n  position: absolute; left: 50%; top: 50%; transform: translate(-50%, -50%); max-width: 520px; padding: 14px 16px;\r\n  border: 1px solid rgba(232, 139, 122, 0.5); background: rgba(10, 11, 13, 0.95); color: #e88b7a;\r\n  font-size: 12px; letter-spacing: 0.02em; line-height: 1.5; text-align: center;\r\n}\r\n.rho-network-view .rn-sugg {\r\n  position: absolute; top: calc(100% + 8px); left: 50%; transform: translateX(-50%); z-index: 5; width: min(380px, 92vw); box-sizing: border-box;\r\n  padding: 11px 6px 6px; pointer-events: auto; border: 1px solid var(--rn-t-bedge); border-radius: 2px; background-color: var(--rn-t-box);\r\n  box-shadow: inset 0 1px 0 var(--rn-t-line); animation: rn-sugg-in 0.24s cubic-bezier(0.2, 0.7, 0.2, 1); transition: border-color 0.6s, background-color 0.6s, box-shadow 0.6s;\r\n  font-family: var(--font-interface);\r\n}\r\n@keyframes rn-sugg-in { from { opacity: 0; transform: translate(-50%, -3px); } to { opacity: 1; transform: translate(-50%, 0); } }\r\n.rho-network-view .rn-sugg-h { padding: 0 11px 7px; font-size: 10.5px; letter-spacing: 0.01em; color: rgba(var(--rn-t-acc-r), 0.62); white-space: nowrap; }\r\n.rho-network-view .rn-sugg-r { margin-top: 1px; padding: 7px 10px 8px; border: 1px solid transparent; border-radius: 2px; cursor: pointer; transition: background 0.18s, border-color 0.18s; }\r\n.rho-network-view .rn-sugg-r:hover, .rho-network-view .rn-sugg-r.on { background: var(--sg-w, rgba(239, 224, 176, 0.14)); border-color: transparent; }\r\n.rho-network-view .rn-sugg-n { font-size: 12.5px; letter-spacing: 0; color: var(--sg, #efe0b0); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }\r\n.rho-network-view .rn-sugg-n::before {\r\n  content: ''; display: inline-block; width: 6px; height: 6px; margin: 0 9px 1px 1px; border-radius: 50%; vertical-align: middle; background: var(--sg, #efe0b0); opacity: 0.85;\r\n}\r\n.rho-network-view .rn-sugg-s {\r\n  margin-top: 2px; padding-left: 16px; font-size: 11.5px; line-height: 1.5; letter-spacing: 0; color: #9d9b95; overflow: hidden;\r\n  display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; word-break: break-word;\r\n}\r\n.rho-network-view .rn-sugg-s b {\r\n  font-weight: normal; color: var(--sg, #efe0b0); background: var(--sg-w, rgba(239, 224, 176, 0.14)); border-radius: 2px; padding: 0 2px; margin: 0 -1px;\r\n}\r\n.rho-network-view .rn-sugg-pv b { font-weight: normal; color: var(--sg, #efe0b0); background: var(--sg-w, rgba(239, 224, 176, 0.14)); border-radius: 2px; padding: 0 2px; margin: 0 -1px; }\r\n.rho-network-view .rn-sugg-pv {\r\n  position: absolute; top: calc(100% + 8px); left: calc(50% + min(190px, 46vw) + 10px); z-index: 5; width: 300px; max-height: 340px; box-sizing: border-box;\r\n  padding: 12px 16px 14px; pointer-events: none; overflow: hidden; border: 1px solid var(--rn-t-bedge); border-radius: 2px; background-color: var(--rn-t-box);\r\n  box-shadow: inset 0 1px 0 var(--rn-t-line); animation: rn-pv-in 0.22s cubic-bezier(0.2, 0.7, 0.2, 1); font-family: var(--font-text);\r\n  -webkit-mask-image: linear-gradient(to bottom, #000 78%, transparent); mask-image: linear-gradient(to bottom, #000 78%, transparent);\r\n}\r\n@keyframes rn-pv-in { from { opacity: 0; transform: translateX(-4px); } to { opacity: 1; transform: none; } }\r\n.rho-network-view .rn-sugg-pv-n { font-family: var(--font-interface); font-size: 12.5px; color: var(--sg, #efe0b0); margin-bottom: 8px; padding-bottom: 7px; border-bottom: 1px solid var(--rn-t-line); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }\r\n.rho-network-view .rn-sugg-pv-l { font-size: 12px; line-height: 1.55; color: #b4b1aa; word-break: break-word; }\r\n.rho-network-view .rn-sugg-pv-l + .rn-sugg-pv-l { margin-top: 2px; }\r\n.rho-network-view .rn-sugg-pv-l.rn-sugg-pv-gap { margin-top: 8px; }\r\n.rho-network-view .rn-sugg-pv-hd { color: #dedbd3; font-weight: 600; }\r\n.rho-network-view .rn-sugg-pv-e { color: #6c6a65; font-style: italic; }\r\n.rho-network-view.rn-paper .rn-sugg { background-color: rgba(19, 15, 6, 0.86); }\r\n.rho-network-view.rn-paper .rn-sugg-pv { background-color: rgba(19, 15, 6, 0.86); }\r\n.rho-network-view {\r\n  --rn-t-acc: #efe0b0; --rn-t-acc-r: 239, 224, 176; --rn-t-line: rgba(239, 224, 176, 0.13);\r\n  --rn-t-edge: rgba(232, 230, 225, 0.14); --rn-t-glass: rgba(10, 11, 13, 0.88); --rn-t-glass2: rgba(10, 11, 13, 0.9); --rn-t-box: rgba(10, 11, 13, 0.86); --rn-t-bedge: rgba(232, 230, 225, 0.16);\r\n}\r\n.rho-network-view.rn-dusk {\r\n  --rn-t-acc: #cbbcf6; --rn-t-acc-r: 203, 188, 246; --rn-t-line: rgba(184, 168, 240, 0.26);\r\n  --rn-t-edge: rgba(184, 168, 240, 0.17); --rn-t-glass: rgba(13, 10, 19, 0.88); --rn-t-glass2: rgba(13, 10, 19, 0.9); --rn-t-box: rgba(13, 10, 19, 0.86); --rn-t-bedge: rgba(184, 168, 240, 0.19);\r\n}\r\n.rho-network-view.rn-ember {\r\n  --rn-t-acc: #f2c29a; --rn-t-acc-r: 242, 194, 154; --rn-t-line: rgba(240, 168, 120, 0.26);\r\n  --rn-t-edge: rgba(240, 168, 120, 0.17); --rn-t-glass: rgba(17, 10, 8, 0.88); --rn-t-glass2: rgba(17, 10, 8, 0.9); --rn-t-box: rgba(17, 10, 8, 0.86); --rn-t-bedge: rgba(240, 168, 120, 0.19);\r\n}\r\n.rho-network-view .rn-card:not(.lifted) { border-color: var(--rn-t-edge); background-color: var(--rn-t-glass); box-shadow: inset 0 1px 0 var(--rn-t-line); }\r\n.rho-network-view .rn-card {\r\n  transition: transform 0.3s cubic-bezier(0.22, 0.8, 0.3, 1), border-color 0.2s, background-color 0.6s, box-shadow 0.6s, opacity 1.2s ease var(--rn-d, 0s), translate 1.2s cubic-bezier(0.22, 0.8, 0.3, 1) var(--rn-d, 0s);\r\n}\r\n.rho-network-view .rn-gear { border-color: var(--rn-t-edge); background-color: var(--rn-t-glass2); box-shadow: inset 0 1px 0 var(--rn-t-line); transition: border-color 0.6s, background-color 0.6s, box-shadow 0.6s; }\r\n.rho-network-view .rn-box { border-color: var(--rn-t-bedge); background-color: var(--rn-t-box); box-shadow: inset 0 1px 0 var(--rn-t-line); transition: left 0.25s ease, border-color 0.6s, background-color 0.6s, box-shadow 0.6s; }\r\n.rho-network-view.rn-paper .rn-card:not(.lifted), .rho-network-view.rn-paper .rn-box { background-color: rgba(19, 15, 6, 0.82); }\r\n.rho-network-view.rn-paper .rn-gear { background-color: rgba(19, 15, 6, 0.86); }\r\n.rho-network-view .rn-tog.on, .rho-network-view .rn-gearbtn:hover, .rho-network-view .rn-gearbtn.on, .rho-network-view .rn-gear-x:hover,\r\n.rho-network-view .rn-gtab.on, .rho-network-view .rn-gchoice span.on { color: var(--rn-t-acc); }\r\n.rho-network-view .rn-gtab.on, .rho-network-view .rn-gchoice span.on { border-color: rgba(var(--rn-t-acc-r), 0.4); }\r\n.rho-network-view .rn-gdiv { color: rgba(var(--rn-t-acc-r), 0.62); }\r\n.rho-network-view .rn-gdiv::after { background: linear-gradient(90deg, rgba(var(--rn-t-acc-r), 0.3), rgba(var(--rn-t-acc-r), 0)); }\r\n.rho-network-view .rn-grange::-webkit-slider-thumb { background: var(--rn-t-acc); box-shadow: 0 0 6px rgba(var(--rn-t-acc-r), 0.35); }\r\n.rho-network-view .rn-gtoggle.on { background: rgba(var(--rn-t-acc-r), 0.22); }\r\n.rho-network-view .rn-gtoggle.on::after { background: var(--rn-t-acc); }\r\n.rho-network-view .rn-add:hover { color: var(--rn-t-acc); border-color: rgba(var(--rn-t-acc-r), 0.3); }\r\n.rho-network-view .rn-helpbtn { font-size: 11px; letter-spacing: 0; line-height: 1; padding: 0 2px; }\r\n.rho-network-view .rn-welcome {\r\n  position: absolute; left: 50%; bottom: 104px; transform: translateX(-50%); z-index: 7; width: 400px; max-width: calc(100% - 48px); box-sizing: border-box;\r\n  padding: 14px 18px 12px; border: 1px solid var(--rn-t-bedge); border-radius: 2px; background-color: var(--rn-t-box); box-shadow: inset 0 1px 0 var(--rn-t-line);\r\n  animation: rn-tip-in 0.35s ease-out; transition: border-color 0.6s, background-color 0.6s, box-shadow 0.6s;\r\n}\r\n.rho-network-view .rn-wel-kick { font-size: 9px; letter-spacing: 0.22em; color: rgba(var(--rn-t-acc-r), 0.62); }\r\n.rho-network-view .rn-wel-title { margin: 8px 0 7px; font-size: 12px; letter-spacing: 0.16em; text-transform: uppercase; color: #e9e6df; }\r\n.rho-network-view .rn-wel-text { font-family: var(--font-text); font-size: 13px; line-height: 1.55; color: #b9b6ae; user-select: text; }\r\n.rho-network-view .rn-wel-text b { font-weight: 500; color: #e9e6df; }\r\n.rho-network-view .rn-wel-foot { display: flex; align-items: center; gap: 14px; margin-top: 13px; }\r\n.rho-network-view .rn-wel-btn { cursor: pointer; user-select: none; white-space: nowrap; font-size: 9px; letter-spacing: 0.16em; color: #55585e; transition: color 0.2s, border-color 0.2s; }\r\n.rho-network-view .rn-wel-btn:hover { color: #b9b6ae; }\r\n.rho-network-view .rn-wel-dots { display: flex; gap: 6px; margin-left: auto; }\r\n.rho-network-view .rn-wel-dots i { width: 5px; height: 5px; border-radius: 50%; cursor: pointer; background: rgba(232, 230, 225, 0.16); transition: background 0.2s; }\r\n.rho-network-view .rn-wel-dots i.on { background: rgba(var(--rn-t-acc-r), 0.75); }\r\n.rho-network-view .rn-wel-next { padding: 4px 9px; border: 1px solid rgba(var(--rn-t-acc-r), 0.35); border-radius: 2px; color: var(--rn-t-acc); }\r\n.rho-network-view .rn-wel-next:hover { color: var(--rn-t-acc); border-color: rgba(var(--rn-t-acc-r), 0.6); }\r\n.rho-network-view .rn-help {\r\n  position: absolute; top: 54px; left: 50%; transform: translateX(-50%); z-index: 6; width: min(540px, calc(100% - 48px)); max-height: calc(100% - 118px); box-sizing: border-box;\r\n  display: flex; flex-direction: column; overflow: hidden; padding: 13px 20px 12px;\r\n  border: 1px solid var(--rn-t-edge); border-radius: 2px; background-color: var(--rn-t-glass2); box-shadow: inset 0 1px 0 var(--rn-t-line), 0 18px 40px -22px rgba(0, 0, 0, 0.8);\r\n  font-family: var(--font-interface); font-size: 12px; letter-spacing: 0.01em; color: #85878b;\r\n  animation: rn-help-in 0.42s cubic-bezier(0.2, 0.7, 0.2, 1); transition: opacity 0.17s ease-in, border-color 0.6s, background-color 0.6s, box-shadow 0.6s;\r\n}\r\n@keyframes rn-help-in { from { opacity: 0; transform: translate(-50%, -6px); } to { opacity: 1; transform: translate(-50%, 0); } }\r\n.rho-network-view .rn-help.rn-out { opacity: 0; pointer-events: none; }\r\n.rho-network-view .rn-help-head { flex: none; display: flex; justify-content: space-between; align-items: center; }\r\n.rho-network-view .rn-help-title { font-size: 13px; color: #dedbd3; }\r\n.rho-network-view .rn-help-x { cursor: pointer; color: #55585e; font-size: 11px; transition: color 0.2s; }\r\n.rho-network-view .rn-help-quick { flex: none; display: flex; flex-wrap: wrap; gap: 4px 16px; margin-top: 9px; }\r\n.rho-network-view .rn-help-tabs { flex: none; display: flex; flex-wrap: wrap; gap: 2px 18px; margin-top: 10px; border-bottom: 1px solid rgba(232, 230, 225, 0.06); }\r\n.rho-network-view .rn-help-tab { cursor: pointer; padding: 0 0 7px; margin-bottom: -1px; border-bottom: 1px solid transparent; font-size: 11.5px; color: #75777b; transition: color 0.25s, border-color 0.25s; }\r\n.rho-network-view .rn-help-tab:hover { color: #b9b6ae; }\r\n.rho-network-view .rn-help-tab.on { color: var(--rn-t-acc); border-bottom-color: rgba(var(--rn-t-acc-r), 0.55); }\r\n.rho-network-view .rn-help-body { overflow-y: hidden; min-height: min(250px, 30vh); padding-top: 8px; }\r\n.rho-network-view .rn-help-sec { animation: rn-sugg-in 0.24s cubic-bezier(0.2, 0.7, 0.2, 1); }\r\n.rho-network-view .rn-help-r { display: grid; grid-template-columns: 132px 1fr; gap: 14px; padding: 5px 0; align-items: baseline; }\r\n.rho-network-view .rn-help-r b { font-weight: 500; font-size: 12px; color: #e9e6df; }\r\n.rho-network-view .rn-help-r span { font-family: var(--font-text); font-size: 12px; line-height: 1.45; color: #a3a19b; }\r\n.rho-network-view .rn-help-foot { flex: none; margin-top: 10px; padding-top: 9px; border-top: 1px solid rgba(232, 230, 225, 0.06); font-size: 11px; color: #55585e; }\r\n.rho-network-view .rn-help-again { cursor: pointer; color: #85878b; transition: color 0.2s; }\r\n.rho-network-view .rn-help-x:hover, .rho-network-view .rn-help-again:hover { color: var(--rn-t-acc); }\r\n.rho-network-view.rn-paper .rn-welcome, .rho-network-view.rn-paper .rn-help { background-color: rgba(19, 15, 6, 0.86); }\r\n.rn-sabout { margin: 0 0 18px; padding: 12px 16px 14px; border: 1px solid var(--background-modifier-border); border-radius: 6px; background: var(--background-secondary); }\r\n.rn-sabout-h { font-weight: var(--font-semibold, 600); color: var(--text-normal); }\r\n.rn-sabout ul { margin: 8px 0 12px; padding-left: 18px; color: var(--text-muted); line-height: 1.5; }\r\n.rn-sabout li { margin: 2px 0; }\r\n"; document.head.appendChild(st); }
    this.registerView(VIEW, (leaf) => { this.diag('view created'); return new NetworkView(leaf, this); });
    this.addRibbonIcon('orbit', 'Open Galaxy Vault', () => this.activate());
    this.addSettingTab(new RhoSettings(this.app, this));
    this.addCommand({ id: 'open', name: 'Open', callback: () => this.activate() });
    this.addCommand({ id: 'how-to-use', name: 'How to use', callback: () => this.howTo() });
    this.app.workspace.trigger(`${this.manifest.id}:ready`, this.api);
  }
  async activate() {
    this.diag('globe clicked');
    try {
      const leaves = this.app.workspace.getLeavesOfType(VIEW);
      const live = leaves.find((l) => l.view instanceof NetworkView && this.views.has(l.view) && !l.view.closed && !l.view.errEl && l.view.contentEl.isConnected);
      if (live) { await this.app.workspace.revealLeaf(live); this.diag('tab brought back'); return; }
      for (const old of leaves) old.detach();
      const leaf = this.app.workspace.getLeaf('tab');
      await leaf.setViewState({ type: VIEW, active: true });
      await this.app.workspace.revealLeaf(leaf);
      this.diag('tab opened');
    } catch (e) { this.diag(`could not open the tab: ${e && e.stack ? e.stack.split('\n').slice(0, 3).join(' | ') : e}`); console.error('Galaxy Vault: could not open the tab', e); }
  }
  howTo() {
    const v = [...this.views][0];
    if (!v) { this.wantWelcome = true; this.activate(); return; }
    try { const r = this.app.workspace.revealLeaf(v.leaf); if (r && r.catch) r.catch(() => {}); } catch {   }
    if (v.intro) v.wantWel = true; else v.openWelcome(0);
  }
  async mapAct(a) {
    let v = [...this.views][0];
    if (!v) { await this.activate(); v = [...this.views][0]; }
    if (!v) return;
    try { const r = this.app.workspace.revealLeaf(v.leaf); if (r && r.catch) r.catch(() => {}); } catch {   }
    const t0 = Date.now(), go = () => { if (v.closed) return; if ((v.intro || !v.sky) && Date.now() - t0 < 8000) { setTimeout(go, 250); return; } v.doAct(a); };
    go();
  }
  saveSettings() { clearTimeout(this.saveT); this.saveT = 0; try { const r = this.saveData(this.settings); if (r && r.catch) r.catch(() => {}); } catch {   } this.writeSpare(); }
  sparePath() { return `${this.app.vault.configDir}/${this.manifest.id}.json`; }
  async readSpare() {
    try {
      const a = this.app.vault.adapter, p = this.sparePath();
      if (!(await a.exists(p))) return null;
      const d = JSON.parse(await a.read(p));
      return d && typeof d === 'object' && !Array.isArray(d) ? d : null;
    } catch { return null; }
  }
  writeSpare() { try { const r = this.app.vault.adapter.write(this.sparePath(), JSON.stringify(this.settings, null, 2)); if (r && r.catch) r.catch(() => {}); } catch {   } }
  snapshotManualColors() {
    const S = this.settings, snap = {};
    for (const k of GALAXY_PRESET_KEYS) snap[k] = S[k];
    for (const k of ['blackHoleColorCustom', 'bgTintCustom', 'orbitColorCustom', 'beltColorCustom', 'linkColorCustom']) snap[k] = S[k];
    this.manualColors = snap;
  }
  resetColors() {
    const S = this.settings;
    const keys = ['galaxyPreset', ...GALAXY_PRESET_KEYS, 'showBgColor', 'skyStyle', 'skyOpacity', 'lensStrength', 'lensRim', 'lensRadius', 'lensColor', 'lensColorCustom', 'ringRandomColor', 'diskRandomColor', 'bhJetColor', 'bhJetColorCustom', 'darkness', 'ambient', 'blackHoleColorCustom', 'bgTintCustom', 'orbitColorCustom', 'beltColorCustom', 'linkColorCustom'];
    for (const k of keys) S[k] = DEFAULTS[k];
    this.manualColors = null;
    this.saveSettings();
    for (const view of this.views) {
      for (const k of keys) { try { view.applySetting(k); } catch (e) { view.fail('a setting', e); } }
    }
  }
  shuffleRingColor() {
    const S = this.settings;
    S.ringRandomColor = true;
    S.ringColorSeed = ((S.ringColorSeed | 0) || 1) + 1;
    S.galaxyPreset = 'manual';
    this.saveSettings();
    for (const view of this.views) { try { view.applySetting('ringRandomColor'); } catch (e) { view.fail('a setting', e); } }
  }
  shuffleDiskColor() {
    const S = this.settings;
    S.diskRandomColor = true;
    S.diskColorSeed = ((S.diskColorSeed | 0) || 1) + 1;
    S.galaxyPreset = 'manual';
    this.saveSettings();
    for (const view of this.views) { try { view.applySetting('diskRandomColor'); } catch (e) { view.fail('a setting', e); } }
  }
  shuffleRingTilt() {
    const S = this.settings;
    S.ringRandomTilt = true;
    S.ringTiltSeed = ((S.ringTiltSeed | 0) || 1) + 1;
    if (settingOf(S, 'ringTilt') < 20) S.ringTilt = 100;
    this.saveSettings();
    for (const view of this.views) { try { view.applySetting('ringRandomTilt'); } catch (e) { view.fail('a setting', e); } }
  }
  shuffleDiskTilt() {
    const S = this.settings;
    S.diskRandomTilt = true;
    S.diskTiltSeed = ((S.diskTiltSeed | 0) || 1) + 1;
    if (settingOf(S, 'diskTilt') < 20) S.diskTilt = 100;
    this.saveSettings();
    for (const view of this.views) { try { view.applySetting('diskRandomTilt'); } catch (e) { view.fail('a setting', e); } }
  }
  resetAll() {
    const S = this.settings;
    const keep = { welcomed: S.welcomed, guideSeen: S.guideSeen, settingsV: S.settingsV };
    for (const k of Object.keys(DEFAULTS)) S[k] = Array.isArray(DEFAULTS[k]) ? [...DEFAULTS[k]] : DEFAULTS[k];
    Object.assign(S, keep);
    this.manualColors = null;
    this.saveSettings();
    for (const view of this.views) {
      for (const k of Object.keys(DEFAULTS)) { try { view.applySetting(k); } catch (e) { view.fail('a setting', e); } }
    }
  }
  setSetting(key, v) {
    const S = this.settings;
    if (key === 'galaxyPreset') {
      const pre = GALAXY_PRESETS[v];
      if (!pre) {
        S.galaxyPreset = 'manual';
        const restore = this.manualColors || DEFAULTS;
        for (const k of GALAXY_PRESET_KEYS) S[k] = restore[k];
        for (const k of ['blackHoleColorCustom', 'bgTintCustom', 'orbitColorCustom', 'beltColorCustom', 'linkColorCustom']) if (restore[k] !== undefined) S[k] = restore[k];
        this.saveSettings();
        for (const view of this.views) {
          for (const k of GALAXY_PRESET_KEYS) { try { view.applySetting(k); } catch (e) { view.fail('a setting', e); } }
          try { view.applySetting('galaxyPreset'); } catch (e) { view.fail('a setting', e); }
        }
        return;
      }
      if (S.galaxyPreset === 'manual' || !this.manualColors) this.snapshotManualColors();
      S[key] = v;
      S.ringRandomColor = false; S.diskRandomColor = false;
      for (const k of GALAXY_PRESET_KEYS) S[k] = pre[k];
      this.saveSettings();
      for (const view of this.views) {
        for (const k of GALAXY_PRESET_KEYS) { try { view.applySetting(k); } catch (e) { view.fail('a setting', e); } }
      }
      return;
    }
    const forcePreset = key === 'ringPreset' || key === 'diskPreset';
    if (!forcePreset && JSON.stringify(S[key]) === JSON.stringify(v)) return;
    S[key] = v;
    if (key === 'orbitColor' || key === 'orbitColorCustom') { S.ringPreset = 'default'; S.ringRandomColor = false; }
    if (key === 'ringPreset') S.ringRandomColor = false;
    if (key === 'beltColor' || key === 'beltColorCustom') { S.diskPreset = 'default'; S.diskRandomColor = false; }
    if (key === 'diskPreset') S.diskRandomColor = false;
    if (GALAXY_PRESET_KEYS.includes(key) || key.endsWith('Custom')) { S.galaxyPreset = 'manual'; this.snapshotManualColors(); }
    const o = SETTINGS.find((x) => x.key === key);
    if (o && (o.range || o.list || o.color)) { clearTimeout(this.saveT); this.saveT = setTimeout(() => this.saveSettings(), 400); }
    else this.saveSettings();
    for (const view of this.views) { try { view.applySetting(key); } catch (e) { view.fail('a setting', e); } }
  }
  clearStars() { try { window.localStorage.removeItem(`${KEY}-stars:${this.app.vault.getName()}`); } catch {   } }
  onunload() { const st = document.getElementById('vg-rn-styles'); if (st) st.remove(); 
    this.clearStars();
    if (this.saveT) this.saveSettings();
    this.app.workspace.trigger(`${this.manifest.id}:unload`);
    if (this.hub) this.hub.sources.clear();
  }
}

module.exports = RhoNetwork;
module.exports.__test = { setPluginCharts: (on) => { PLUGIN_CHARTS = !!on; }, springStep, starScale, makeRogues, ROGUE_N, rng, ROCKET_CAP, spaceOut, PLANET_GAP, CLASSIC, CLASSIC_TINT, DUSK, TWIN_P, AMB_IDLE, AMB_BUSY, TIDY_MS, NOVA_SHRINK, GRAVE_TE, GRAVE_R, holeSize, holePull, HOLE_RO, HOLE_SQ, HOLE_TILT, ROCKET_VOLLEY, GLOBE_R, NetworkView, Hub, layout, tint, hash, findHub, yawToRight, shortTurn, firstLineOf, ago, makeBelt, beltNear, makeHaze, BELT_HAZE, BELT_NEAR, BELT_GREY, BELT_A, groupNotes,inScope, scopeHub, planetScore, byName, baseName, PLANET_ALL, PLANET_SUM, PLANET_MIN, PLANET_FOCUS, REACH, CORE, RING_CAP, agoShort, topBy, sparkBuckets, foldersOf, WIDGETS, WIDGET_DEFAULT, chartNums, chartFmt, SPANS, SETTINGS, settingsOn, DEFAULTS, THEMES, settingOf, paceOf, REST_AFTER_MS,pctOf, spcSize, SETTINGS_V, migrateSettings, excludeList, liftAt, paperLum, RhoSettings, WAVE_MS, FLOOD_QUIET, PAPER, INK, inkOf, PALETTE, SAND, MONO, HALLOWEEN, PRESETS, agePlan, AGE_STEPS, tourPose, skyAim, tourPick, tourBase, orbitEq, blendPose, freeAim, rotX, rotY, smooth5, TOUR_FREE_KINDS, TOUR_RATE, TOUR_FAR, TOUR_FAR_TOP, TOUR_CRANE_MS, TOUR_FREE_MS, TOUR_GLIDE_FREE, TOUR_EXIT_MS, TOUR_ZONE, TOUR_PITCH, TOUR_TOP, FREE_CYP, FREE_KZ, TOUR_KINDS, TOUR_ZT, TOUR_ZFAR, TOUR_SHEET, TOUR_DOWN, TOUR_NAMES, TOUR_SHOT_MS, TOUR_STILL_MS, TOUR_GLIDE_MS, TOUR_GLIDE_MORE, TOUR_SWING, REST_PITCH, SKY_PX, snapNice, editRuns, BOX_MIN_W, dueOf, dayOf, DUE_KEYS, noteSeams, seamAfter, NOTE_CHUNK_MIN, NOTE_TALL, noteCharts, hasChart, BELT2_PAD, chartSvg, chartEl, xyTicks, suggTerms, contextHit, contextSnippet, splitHits, peekLines, suggTone, clickOdds, clickKind, turnPose, poseProject, clickPose, CG_UP, RING_GAIN, LAND_GAIN, RIM_VIEW, RIM_BELTS, GLOW_VIEW, GLOW_CORE_K, GLOW_EASE, GLOW_XF, GLOW_EDGE, GLOW_FADE, CLEAR_F0, CLEAR_GROW, SET_XF, SET_FADES, XF_HOLD, XF_FADE, XF_DROP, INK_AMB, INK_RIM, clearStops, driftAt, CG_DRIFT, CG_HZ_Y, CRISP_MAX, BELT1_BAND, BELT1_SKIRT, BOX_EDGE, BOX_EDGE2, PIN_GAP, driftPose, graphQuery, parseGraphGroups, graphColorFn, ROCKETS_IDLE, ROCKETS_BUSY, ROCKETS_PER5_MAX, AMB_MAX, MAIL_MIN, MAIL_GLOW, TOUR_LAND, SET_EASE, SET_EASED, CG_OUTS, CG_TILT, CLEAR_D, CG_HZ_EYE, CG_BELT_EYE, CG_BELT_OUT, WELCOME_STEPS, GUIDE_V, NEWS_STEPS, WELCOME_MS, helpSheet, ZOOM_OUT_LAND, ZOOM_MIN };