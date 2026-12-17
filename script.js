import { TransformControls } from
    "three/addons/controls/TransformControls.js";

import * as THREE from "three";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";

// 移動できるオブジェクトを登録する配列
const editableObjects = [];

// シーンを作成
const scene = new THREE.Scene();
scene.background = new THREE.Color(0x000000) // 背景を黒に;

// 地面の高さ（ほかの部分でも使います）
const GROUND_Y = -1.7;

// キーボードで操作モードを切り替える
window.addEventListener("keydown", function (event) {
    const key = event.key.toLowerCase();

    if (key === "t") {
        transformControls.setMode("translate");
        console.log("移動モード");
    }

    if (key === "r") {
        transformControls.setMode("rotate");
        console.log("回転モード");
    }

    if (key === "s") {
        transformControls.setMode("scale");
        console.log("拡大・縮小モード");
    }
});

// ===== Wheelクラス（車輪1個） =====
// 先週の赤い車輪・黄色い車輪を、半径と色を変えて作れるようにしたクラス
class Wheel extends THREE.Mesh {
    constructor(radius, color) {
        const geometry = new THREE.CylinderGeometry(radius, radius, 0.3, 32);
        const material = new THREE.MeshStandardMaterial({
            color: color,
            wireframe: true
        });
        super(geometry, material);

        // 車輪の向き
        this.rotation.x = Math.PI / 2;
    }

    // 車輪を回す（車軸のまわりに回転）
    spin(angle) {
        this.rotation.y += angle;
    }
}

// ===== ToyTrainクラス（先週のトロッコ） =====
class ToyTrain extends THREE.Group {
    constructor() {
        super();

        // 車体
        const bodyGeometry = new THREE.CylinderGeometry(0.7, 0.7, 3, 32);
        const bodyMaterial = new THREE.MeshPhongMaterial({ color: 0x00cc00 });
        const bodyMesh = new THREE.Mesh(bodyGeometry, bodyMaterial);
        bodyMesh.rotation.z = Math.PI / 2;
        bodyMesh.position.set(-0.8, 0, 0);
        this.add(bodyMesh);

        // 運転席
        const cabinGeometry = new THREE.BoxGeometry(1.5, 2, 1.5);
        const cabinMaterial = new THREE.MeshPhongMaterial({ color: 0x0000ff });
        const cabinMesh = new THREE.Mesh(cabinGeometry, cabinMaterial);
        cabinMesh.position.set(0.8, 0.3, 0);
        this.add(cabinMesh);

        // 煙突
        const chimneyGeometry = new THREE.ConeGeometry(0.3, 0.5, 32);
        const chimneyMaterial = new THREE.MeshPhongMaterial({ color: 0x663333 });
        const chimneyMesh = new THREE.Mesh(chimneyGeometry, chimneyMaterial);
        chimneyMesh.rotation.z = Math.PI;
        chimneyMesh.position.set(-1.5, 0.8, 0);
        this.add(chimneyMesh);

        // 車輪（Wheelクラスから作る）
        this.wheels = [];

        // 赤い車輪
        const wheel1 = new Wheel(0.5, 0xcc0000);
        wheel1.position.set(0.8, -0.5, 0.85);
        const wheel2 = new Wheel(0.5, 0xcc0000);
        wheel2.position.set(0.8, -0.5, -0.85);

        // 黄色い車輪
        const yellowWheel1 = new Wheel(0.35, 0xffff00);
        yellowWheel1.position.set(-0.4, -0.65, 0.65);
        const yellowWheel2 = new Wheel(0.35, 0xffff00);
        yellowWheel2.position.set(-1.4, -0.65, 0.65);
        const yellowWheel3 = new Wheel(0.35, 0xffff00);
        yellowWheel3.position.set(-0.4, -0.65, -0.65);
        const yellowWheel4 = new Wheel(0.35, 0xffff00);
        yellowWheel4.position.set(-1.4, -0.65, -0.65);

        for (const wheel of [wheel1, wheel2, yellowWheel1, yellowWheel2, yellowWheel3, yellowWheel4]) {
            this.add(wheel);
            this.wheels.push(wheel);
        }

        // グループの中心を原点に移動させる（先週と同じ処理）
        const box = new THREE.Box3().setFromObject(this);
        const center = new THREE.Vector3();
        box.getCenter(center);
        this.children.forEach((child) => {
            child.position.sub(center);
        });
    }

    // すべての車輪を回す
    rotateWheels(angle) {
        for (const wheel of this.wheels) {
            wheel.spin(angle);
        }
    }
}

// 円形レールを作成する関数
function createCircularRail(scene) {

    // レールの寸法
    const railCenterRadius = 9.5;
    const railWidth = 1.5;
    const innerRadius = railCenterRadius - railWidth / 2;
    const outerRadius = railCenterRadius + railWidth / 2;

    // レールの材質
    const railMaterial = new THREE.MeshStandardMaterial({
        color: 0x777777,
        roughness: 0.4,
        metalness: 0.2,
    });

    // レールをまとめるGroup
    const RailGroup = new THREE.Group();

    // 内側のレール
    const innerRailGeometry = new THREE.TorusGeometry(
        innerRadius,
        0.08,
        12,
        100
    );

    const innerRail = new THREE.Mesh(
        innerRailGeometry,
        railMaterial
    );

    innerRail.rotation.x = Math.PI / 2;
    innerRail.position.y = 0.18;
    RailGroup.add(innerRail);

    // 外側のレール
    const outerRailGeometry = new THREE.TorusGeometry(
        outerRadius,
        0.08,
        12,
        100
    );

    const outerRail = new THREE.Mesh(
        outerRailGeometry,
        railMaterial
    );

    outerRail.rotation.x = Math.PI / 2;
    outerRail.position.y = 0.18;
    RailGroup.add(outerRail);

    // 枕木の形状
    const sleeperGeometry = new THREE.BoxGeometry(
        0.3,  // 幅
        0.2,  // 高さ
        railWidth + 0.6   // 長さ（レール幅より少し長くして、両側のレールがしっかり乗るように）
    );

    // 枕木の材質
    const sleeperMaterial = new THREE.MeshStandardMaterial({
        color: 0x79502b
    });

    // 枕木の原型
    const sleeperTemplate = new THREE.Mesh(
        sleeperGeometry,
        sleeperMaterial
    );

    // 枕木をまとめるGroup
    const sleepersGroup = new THREE.Group();

    // 30本の枕木を配置
    for (let i = 0; i < 30; i++) {

        // 回転の中心となるGroup
        const pivot = new THREE.Group();

        // 枕木を複製
        const sleeper = sleeperTemplate.clone();

        // 円の中心からレールの中心半径だけ離れた位置に置く
        sleeper.position.set(0, 0, railCenterRadius);

        pivot.add(sleeper);

        // 12度ずつ回転
        pivot.rotation.y = i * Math.PI * 2 / 30;

        sleepersGroup.add(pivot);
    }

    // RailGroupに枕木を追加
    RailGroup.add(sleepersGroup);

    // 枕木が地面のすぐ上に来るように下げる
    RailGroup.position.y = GROUND_Y + 0.2;

    // シーンにレール全体を追加
    scene.add(RailGroup);
}

// sceneの作成後に実行
createCircularRail(scene);

// ===== Mountains（山）お手本：奥の中央に4つ、とがった山 =====

const lightMountainMaterial = new THREE.MeshStandardMaterial({
    color: 0x66736e, // 明るめの灰緑
    roughness: 1,
    flatShading: true
});

const darkMountainMaterial = new THREE.MeshStandardMaterial({
    color: 0x45524e, // 暗めの灰緑
    roughness: 1,
    flatShading: true
});

function createMountain(x, z, radius, height, material) {
    const mountain = new THREE.Mesh(
        new THREE.ConeGeometry(radius, height, 4),
        material
    );
    mountain.position.set(x, GROUND_Y + height / 2, z);
    mountain.rotation.y = Math.PI / 4;
    scene.add(mountain);
    return mountain;
}

createMountain(-22, -60, 15, 27, lightMountainMaterial); // 左の山
createMountain(-8, -48, 9, 18, darkMountainMaterial);    // 左の小さい山
createMountain(12, -62, 17, 33, lightMountainMaterial);  // 一番大きい山
createMountain(28, -50, 12, 26, darkMountainMaterial);   // 右の山

// ===== Hills（丘）お手本：山の手前に、平たい丘が2つ =====
const hillMaterial = new THREE.MeshStandardMaterial({
    color: 0x3f5e37,
    roughness: 1
});

function createHill(x, z, sx, sy, sz) {
    const hill = new THREE.Mesh(
        new THREE.SphereGeometry(1, 32, 16),
        hillMaterial
    );
    hill.scale.set(sx, sy, sz);
    hill.position.set(x, GROUND_Y, z);
    scene.add(hill);
    return hill;
}

createHill(-12, -36, 26, 3, 10); // 左の丘
createHill(28, -30, 22, 3, 9);  // 右の丘

// ===== Trees（木） =====
function createTree(x, z, size) {

    const tree = new THREE.Group();

    // Trunk
    const trunk = new THREE.Mesh(
        new THREE.CylinderGeometry(0.4, 0.6, 3, 8),
        new THREE.MeshStandardMaterial({ color: 0x6b3a22 })
    );
    trunk.position.y = 1.5;
    tree.add(trunk);

    // Leaves
    const leaves = new THREE.Mesh(
        new THREE.ConeGeometry(2, 5, 8),
        new THREE.MeshStandardMaterial({ color: 0x1f5a30 })
    );
    leaves.position.y = 5;
    tree.add(leaves);

    tree.position.set(x, GROUND_Y, z);
    tree.scale.set(size, size, size);

    scene.add(tree);
    return tree;
}

// 家のまわり（川の向こう側）
createTree(-16, -19, 1.2);
createTree(13, -24, 1.0);
createTree(21, -18, 1.2);
// 手前
createTree(-38, 16, 2.2); // 左手前の大きい木
createTree(28, 12, 1.6);  // 駅の右
createTree(40, 50, 2.6);  // 柵の角の大きい木

// ===== River（川）お手本：左奥から手前へ流れ、橋の下を通って右へ =====
// 中心線の点をなめらかにつないで、幅のある帯にする
function createRiver(points, width) {
    const curve = new THREE.CatmullRomCurve3(
        points.map((p) => new THREE.Vector3(p.x, 0, p.z))
    );

    const riverPoints = curve.getPoints(120);
    const vertices = [];
    const indices = [];

    for (let i = 0; i < riverPoints.length; i++) {
        const point = riverPoints[i];
        const tangent = curve.getTangent(i / (riverPoints.length - 1));
        const side = new THREE.Vector3(-tangent.z, 0, tangent.x).normalize();

        const left = point.clone().addScaledVector(side, width / 2);
        const right = point.clone().addScaledVector(side, -width / 2);

        // 草原（-1.7）より少しだけ上
        vertices.push(left.x, -1.65, left.z, right.x, -1.65, right.z);

        if (i < riverPoints.length - 1) {
            const n = i * 2;
            indices.push(n, n + 2, n + 1);
            indices.push(n + 1, n + 2, n + 3);
        }
    }

    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute("position", new THREE.Float32BufferAttribute(vertices, 3));
    geometry.setIndex(indices);
    geometry.computeVertexNormals();

    const material = new THREE.MeshStandardMaterial({
        color: 0x4aa8d8,
        roughness: 0.3,
        transparent: true,
        opacity: 0.8,
        side: THREE.DoubleSide
    });

    const river = new THREE.Mesh(geometry, material);
    scene.add(river);
    return river;
}

const river = createRiver(
    [
        { x: -42, z: -80 }, // 左奥の端から
        { x: -42, z: -55 },
        { x: -38, z: -25 },
        { x: -24, z: -5 },
        { x: -9.5, z: 0 },  // 橋の下
        { x: 10, z: -1 },   // レールの中を通る
        { x: 40, z: 5 },
        { x: 60, z: 12 },
        { x: 80, z: 17 }    // 右の端へ
    ],
    9
);

// ===== Railway Bridge（鉄橋） =====

const bridge = new THREE.Group();

// 橋の床の材質
const deckMaterial = new THREE.MeshStandardMaterial({
    color: 0x573923
});

// 橋の床（長さ16、幅14）
const deckGeometry = new THREE.BoxGeometry(16, 0.5, 10);
const deck = new THREE.Mesh(deckGeometry, deckMaterial);
deck.position.set(0, 1.5, 0);
bridge.add(deck);

// 手すりの材質
const bridgeRailMaterial = new THREE.MeshStandardMaterial({
    color: 0x573923
});

// 手すりの形状
const railGeometry = new THREE.BoxGeometry(16, 0.8, 0.3);

// 左側の手すり
const rail1 = new THREE.Mesh(railGeometry, bridgeRailMaterial);
rail1.position.set(0, 2.15, -4.85);
bridge.add(rail1);

// 右側の手すり
const rail2 = new THREE.Mesh(railGeometry, bridgeRailMaterial);
rail2.position.set(0, 2.15, 4.85);
bridge.add(rail2);

// Bridge pillars（橋脚）
const pillarGeometry = new THREE.BoxGeometry(0.8, 2, 0.8);

const pillarMaterial = new THREE.MeshStandardMaterial({
    color: 0x8b8174
});

// 橋脚を配置
for (let x = -7.5; x <= 7.5; x += 15) {
    for (const z of [-0.6, 2.6]) {
        const pillar = new THREE.Mesh(
            pillarGeometry,
            pillarMaterial
        );

        pillar.position.set(x, 0.5, z);
        bridge.add(pillar);
    }
}

// 橋の位置を調整
bridge.position.set(-9.5, -1.65, 0);

// 円形レールの接線方向に合わせる
bridge.rotation.y = Math.PI / 2;

// 移動できるオブジェクトとして登録
bridge.userData.editable = true;
editableObjects.push(bridge);

// シーンに追加
scene.add(bridge);

// House group
const house = new THREE.Group();

// House body
const houseBodyGeometry = new THREE.BoxGeometry(6, 4, 5);

const houseBodyMaterial = new THREE.MeshStandardMaterial({
    color: 0xf2e5c9
});

const houseBody = new THREE.Mesh(
    houseBodyGeometry,
    houseBodyMaterial
);

houseBody.position.y = 2;
house.add(houseBody);

// Roof
const roofGeometry = new THREE.ConeGeometry(4.5, 3, 4);

const roofMaterial = new THREE.MeshStandardMaterial({
    color: 0x9b4938
});

const roof = new THREE.Mesh(
    roofGeometry,
    roofMaterial
);

roof.rotation.y = Math.PI / 4;
roof.position.y = 5.5;
house.add(roof);

// House position
house.position.set(0, GROUND_Y, -20); // 川の向こう、丘の手前
house.scale.set(0.6, 0.6, 0.6);

// Sceneに追加
scene.add(house);

// ===== Station（駅） =====

// ここに駅のコードを追加

// Create a small railway station
function createStation(x, z, rotation) {

    const station = new THREE.Group();

    // Materials
    const platformMaterial = new THREE.MeshStandardMaterial({
        color: 0x999999
    });

    const wallMaterial = new THREE.MeshStandardMaterial({
        color: 0xf0dfbd
    });

    const roofMaterial = new THREE.MeshStandardMaterial({
        color: 0x65432d
    });

    const woodMaterial = new THREE.MeshStandardMaterial({
        color: 0x79502b
    });

    // Platform
    const platform = new THREE.Mesh(
        new THREE.BoxGeometry(16, 0.5, 5),
        platformMaterial
    );

    platform.position.y = 0.25;
    station.add(platform);

    // Station building
    const building = new THREE.Mesh(
        new THREE.BoxGeometry(6, 3, 4),
        wallMaterial
    );

    building.position.set(-3, 2, 0);
    station.add(building);

    // Roof
    const roof = new THREE.Mesh(
        new THREE.BoxGeometry(7, 0.4, 5),
        roofMaterial
    );

    roof.position.set(-3, 3.7, 0);
    station.add(roof);

    // Shelter posts
    for (let z = -2; z <= 2; z += 4) {

        const post = new THREE.Mesh(
            new THREE.BoxGeometry(0.25, 3, 0.25),
            woodMaterial
        );

        post.position.set(4, 1.75, z);
        station.add(post);
    }

    // Shelter roof
    const shelterRoof = new THREE.Mesh(
        new THREE.BoxGeometry(5, 0.3, 5),
        roofMaterial
    );

    shelterRoof.position.set(4, 3.3, 0);
    station.add(shelterRoof);

    // Station sign
    const sign = new THREE.Mesh(
        new THREE.BoxGeometry(3.5, 1, 0.2),
        woodMaterial
    );

    sign.position.set(0, 4.5, -2.2);
    station.add(sign);

    // Bench
    const bench = new THREE.Mesh(
        new THREE.BoxGeometry(2.5, 0.25, 0.7),
        woodMaterial
    );

    bench.position.set(4, 1, 0);
    station.add(bench);

    // Position and rotation
    station.position.set(x, -0.1, z);
    station.rotation.y = rotation;

    scene.add(station);

    return station;
}
const station = createStation(10, 12, Math.PI / 6);
station.userData.editable = true;
editableObjects.push(station);

// Create a wooden fence
function createFence(x, z, length, rotation) {
  const fence = new THREE.Group();

  const woodMaterial = new THREE.MeshStandardMaterial({
    color: 0x80552f,
  });

  // Number of fence posts
  const postCount = Math.floor(length / 3);

  // Vertical posts
  for (let i = 0; i <= postCount; i++) {
    const post = new THREE.Mesh(
      new THREE.BoxGeometry(0.25, 1.5, 0.25),
      woodMaterial,
    );

    post.position.set(-length / 2 + (length / postCount) * i, 0.75, 0);

    fence.add(post);
  }

  // Horizontal rails
  for (let y = 0.5; y <= 1; y += 0.5) {
    const rail = new THREE.Mesh(
      new THREE.BoxGeometry(length, 0.2, 0.2),
      woodMaterial,
    );

    rail.position.set(0, y, 0);
    fence.add(rail);
  }

  fence.position.set(x, -0.1, z);
  fence.rotation.y = rotation;

  scene.add(fence);

  return fence;
}
// 右手前の柵（L字）
const fence1 = createFence(37, 29, 33, Math.PI / 2 + 0.15); // 奥から手前へのびる柵
fence1.position.y = GROUND_Y;
const fence2 = createFence(22, 47, 26, -0.08);               // 手前の横向きの柵
fence2.position.y = GROUND_Y;

function createDirtRoad(points, width) {
  const curve = new THREE.CatmullRomCurve3(
    points.map((p) => new THREE.Vector3(p.x, 0, p.z)),
  );

  const roadMaterial = new THREE.MeshStandardMaterial({
    color: 0xad895f,
    roughness: 1,
    side: THREE.DoubleSide,
  });

  const roadPoints = curve.getPoints(50);
  const vertices = [];
  const indices = [];

  for (let i = 0; i < roadPoints.length; i++) {
    const point = roadPoints[i];
    const tangent = curve.getTangent(i / (roadPoints.length - 1));

    const side = new THREE.Vector3(-tangent.z, 0, tangent.x).normalize();

    const left = point.clone().addScaledVector(side, width / 2);
    const right = point.clone().addScaledVector(side, -width / 2);

    vertices.push(left.x, -1.64, left.z, right.x, -1.64, right.z);

    if (i < roadPoints.length - 1) {
      const n = i * 2;
      indices.push(n, n + 2, n + 1);
      indices.push(n + 1, n + 2, n + 3);
    }
  }

  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute(
    "position",
    new THREE.Float32BufferAttribute(vertices, 3),
  );
  geometry.setIndex(indices);
  geometry.computeVertexNormals();

  const road = new THREE.Mesh(geometry, roadMaterial);
  scene.add(road);

  return road;
}

const road = createDirtRoad(
  [
    { x: -26, z: 19 },
    { x: -18, z: 17 },
    { x: -9, z: 14 },
    { x: -2, z: 17 },
    { x: 3, z: 25 },
    { x: 7, z: 33 },
  ],
  4,
);
road.userData.editable = true;
editableObjects.push(road);

// Load sky panorama image
const skyTexture = new THREE.TextureLoader().load("Sky.jpg");

skyTexture.colorSpace = THREE.SRGBColorSpace;

// Sky material
const skyMaterial = new THREE.MeshBasicMaterial({
  map: skyTexture,
  side: THREE.BackSide,
  depthWrite: false,
});

// Large cylinder surrounding the landscape
const skyGeometry = new THREE.CylinderGeometry(
  120, // Top radius
  120, // Bottom radius
  300, // Height
  64, // Radial segments
  1,
  true, // Open-ended cylinder
);

const sky = new THREE.Mesh(skyGeometry, skyMaterial);

// Raise the cylinder
sky.position.y = 100;

scene.add(sky);
//地面の設定
// Grassland
const grassGeometry = new THREE.PlaneGeometry(160, 160); // 空の円筒（半径120）の中に角まで収まる大きさ

// Load grass texture
const grassTexture = new THREE.TextureLoader().load("grass1.jpg");

grassTexture.wrapS = THREE.RepeatWrapping;
grassTexture.wrapT = THREE.RepeatWrapping;

grassTexture.repeat.set(6, 6);

grassTexture.colorSpace = THREE.SRGBColorSpace;

// Grass material
const grassMaterial = new THREE.MeshStandardMaterial({
  map: grassTexture,
  roughness: 1,
});
const grassland = new THREE.Mesh(grassGeometry, grassMaterial);

// Lay the plane horizontally
grassland.rotation.x = -Math.PI / 2;

grassland.position.y = -1.7; // Adjust the height as needed

scene.add(grassland);

// グリッド線（お手本の白いマス目）
const grid = new THREE.GridHelper(160, 32, 0xffffff, 0xffffff);
grid.position.y = -1.68;
grid.material.transparent = true;
grid.material.opacity = 0.5;
scene.add(grid);

// ===== ToyTrainを1台作って公転軌道に乗せる =====
const toytrain = new ToyTrain();

const orbitGroup = new THREE.Group();
// Toytrainを公転グループに入れる
orbitGroup.add(toytrain);
// 円の中心から離す。課題のコードでは10だが、
// レールの中心半径9.5に合わせると車輪がちょうどレールに乗る
toytrain.position.set(9.5, 0, 0);

// 車輪の一番下がレールの上面（高さ0.26）に来るように持ち上げる
const trainBox = new THREE.Box3().setFromObject(toytrain);
toytrain.position.y = 0.26 - trainBox.min.y;

// 煙突側（-x方向）が進行方向を向くように回す
toytrain.rotation.y = -Math.PI / 2;
// シーンに追加
scene.add(orbitGroup);

// ===== ここから追加：表示に必要なもの =====

// カメラ（斜め上からレール全体を見下ろす）
const camera = new THREE.PerspectiveCamera(
    45,
    window.innerWidth / window.innerHeight,
    0.1,
    1000
);
camera.position.set(10, 40, 80); // お手本と同じく手前の斜め上から奥を見る
camera.lookAt(0, 0, -10);

// レンダラー（canvasを作ってページに追加）
const renderer = new THREE.WebGLRenderer({ antialias: true });
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.setPixelRatio(window.devicePixelRatio);
document.body.appendChild(renderer.domElement);

// 座標軸（赤:x 緑:y 青:z）お手本と同じ表示
const axesHelper = new THREE.AxesHelper(15);
scene.add(axesHelper);

// マウスで視点を回転・ズームできるようにする
const controls = new OrbitControls(camera, renderer.domElement);
controls.target.set(0, 0, -10); // カメラが見る中心

// ライト（MeshStandardMaterialは光がないと真っ黒になる）
const ambientLight = new THREE.AmbientLight(0xffffff, 0.6);
scene.add(ambientLight);

const directionalLight = new THREE.DirectionalLight(0xffffff, 1.2);
directionalLight.position.set(10, 20, 10);
scene.add(directionalLight);

// ===== TransformControls（オブジェクト移動機能） =====

const transformControls = new TransformControls(
    camera,
    renderer.domElement
);

scene.add(transformControls);

// 移動モードに設定
transformControls.setMode("translate");

// 1単位ずつ移動
transformControls.setTranslationSnap(1);

// オブジェクト移動中は視点操作を停止
transformControls.addEventListener(
    "dragging-changed",
    function (event) {
        controls.enabled = !event.value;
    }
);

// オブジェクト選択用
const raycaster = new THREE.Raycaster();
const mouse = new THREE.Vector2();

renderer.domElement.addEventListener(
    "pointerdown",
    function (event) {

        if (transformControls.dragging) {
            return;
        }

        const rect = renderer.domElement.getBoundingClientRect();

        mouse.x =
            ((event.clientX - rect.left) / rect.width) * 2 - 1;

        mouse.y =
            -((event.clientY - rect.top) / rect.height) * 2 + 1;

        raycaster.setFromCamera(mouse, camera);

        const intersects = raycaster.intersectObjects(
            editableObjects,
            true
        );

        if (intersects.length > 0) {

            let selected = intersects[0].object;

            while (
                selected.parent &&
                !selected.userData.editable
            ) {
                selected = selected.parent;
            }

            transformControls.attach(selected);

        } else {

            transformControls.detach();
        }
    }
);

// 移動後の座標を表示
transformControls.addEventListener(
    "mouseUp",
    function () {

        const obj = transformControls.object;

        if (obj) {
            console.log(
                "Position:",
                obj.position.x.toFixed(1),
                obj.position.y.toFixed(1),
                obj.position.z.toFixed(1)
            );
        }
    }
);


// 描画ループ
function animate() {
    requestAnimationFrame(animate);
    controls.update();

    // 公転させる
    orbitGroup.rotation.y += 0.01;
    // 車輪を回す
    toytrain.rotateWheels(0.1);
    renderer.render(scene, camera);
}
animate();

// ウィンドウサイズ変更に対応
window.addEventListener("resize", () => {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
});