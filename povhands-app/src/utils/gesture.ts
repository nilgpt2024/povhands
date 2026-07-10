import type { FrameAnnotation, HandLandmark, OperationNode } from '@/types';

/** 关键点索引常量 */
const WRIST = 0;
const THUMB_TIP = 4;
const INDEX_TIP = 8;
const MIDDLE_TIP = 12;
const RING_TIP = 16;
const PINKY_TIP = 20;
const INDEX_MCP = 5;
const MIDDLE_MCP = 9;
const RING_MCP = 13;
const PINKY_MCP = 17;
const PALM_INDICES = [WRIST, INDEX_MCP, MIDDLE_MCP, RING_MCP, PINKY_MCP];
const FINGERTIP_INDICES = [THUMB_TIP, INDEX_TIP, MIDDLE_TIP, RING_TIP, PINKY_TIP];

/** 分析窗口大小（毫秒） */
const WINDOW_MS = 500;
/** 窗口内最少帧数 */
const MIN_FRAMES = 3;

/** 捏取：拇指尖与食指尖距离 */
const PINCH_THRESHOLD = 0.05;
/** 抓取：指尖到手掌中心平均距离 */
const GRASP_THRESHOLD = 0.1;
/** 滑动：手腕位移 */
const SWIPE_THRESHOLD = 0.1;
/** 旋转：手腕到中指MCP角度变化（弧度，约30度） */
const ROTATE_THRESHOLD = 0.5;
/** 点击：食指尖位移且手腕稳定 */
const TAP_FINGER_THRESHOLD = 0.05;
const TAP_WRIST_STABILITY = 0.03;

function distance(a: HandLandmark, b: HandLandmark): number {
  return Math.sqrt(Math.pow(a.x - b.x, 2) + Math.pow(a.y - b.y, 2));
}

function getPalmCenter(landmarks: HandLandmark[]): HandLandmark {
  let x = 0, y = 0, z = 0;
  for (const i of PALM_INDICES) {
    if (landmarks[i]) {
      x += landmarks[i].x;
      y += landmarks[i].y;
      z += landmarks[i].z;
    }
  }
  return { x: x / PALM_INDICES.length, y: y / PALM_INDICES.length, z: z / PALM_INDICES.length };
}

function getHandAngle(landmarks: HandLandmark[]): number {
  const wrist = landmarks[WRIST];
  const midMCP = landmarks[MIDDLE_MCP];
  if (!wrist || !midMCP) return 0;
  return Math.atan2(midMCP.y - wrist.y, midMCP.x - wrist.x);
}

/** 分析单个时间窗口内的手势 */
function analyzeWindow(frames: FrameAnnotation[]): OperationNode | null {
  const withHands = frames.filter((f) => f.hands.length > 0 && f.hands[0].landmarks.length >= 21);
  if (withHands.length < MIN_FRAMES) return null;

  const first = withHands[0];
  const last = withHands[withHands.length - 1];
  const firstHand = first.hands[0];
  const lastHand = last.hands[0];
  const lm1 = firstHand.landmarks;
  const lm2 = lastHand.landmarks;

  const timestamp = first.timestamp;

  // 1. 捏取检测：拇指尖与食指尖距离
  const pinchDist = distance(lm1[THUMB_TIP], lm1[INDEX_TIP]);
  if (pinchDist < PINCH_THRESHOLD) {
    return { timestamp, type: 'pinch', description: '检测到捏取动作', handPose: 'pinch' };
  }

  // 2. 抓取检测：所有指尖到手掌中心的平均距离
  const palmCenter = getPalmCenter(lm1);
  const fingertipDists = FINGERTIP_INDICES.map((i) => distance(lm1[i], palmCenter));
  const avgFingertipDist = fingertipDists.reduce((a, b) => a + b, 0) / fingertipDists.length;
  if (avgFingertipDist < GRASP_THRESHOLD) {
    return { timestamp, type: 'grasp', description: '检测到抓取动作', handPose: 'grasp' };
  }

  // 3. 滑动检测：手腕大位移
  const wristMovement = distance(lm1[WRIST], lm2[WRIST]);
  if (wristMovement > SWIPE_THRESHOLD) {
    const dx = lm2[WRIST].x - lm1[WRIST].x;
    const dy = lm2[WRIST].y - lm1[WRIST].y;
    const direction = Math.abs(dx) > Math.abs(dy) ? '水平' : '垂直';
    return { timestamp, type: 'swipe', description: `检测到${direction}滑动`, handPose: 'swipe' };
  }

  // 4. 旋转检测：手部角度变化
  const startAngle = getHandAngle(lm1);
  const endAngle = getHandAngle(lm2);
  let angleDiff = Math.abs(endAngle - startAngle);
  if (angleDiff > Math.PI) angleDiff = 2 * Math.PI - angleDiff;
  if (angleDiff > ROTATE_THRESHOLD) {
    return { timestamp, type: 'rotate', description: '检测到旋转动作', handPose: 'rotate' };
  }

  // 5. 点击检测：食指尖移动但手腕稳定
  const indexTipMovement = distance(lm1[INDEX_TIP], lm2[INDEX_TIP]);
  const wristStability = distance(lm1[WRIST], lm2[WRIST]);
  if (indexTipMovement > TAP_FINGER_THRESHOLD && wristStability < TAP_WRIST_STABILITY) {
    return { timestamp, type: 'tap', description: '检测到点击动作', handPose: 'tap' };
  }

  return null;
}

/** 从帧标注数据中识别操作节点 */
export function recognizeOperations(frames: FrameAnnotation[]): OperationNode[] {
  if (frames.length < 5) return [];

  const operations: OperationNode[] = [];
  let windowStart = frames[0].timestamp;
  let windowFrames: FrameAnnotation[] = [];

  for (const frame of frames) {
    if (frame.timestamp - windowStart >= WINDOW_MS) {
      if (windowFrames.length >= MIN_FRAMES) {
        const op = analyzeWindow(windowFrames);
        if (op) operations.push(op);
      }
      windowFrames = [];
      windowStart = frame.timestamp;
    }
    windowFrames.push(frame);
  }

  // 处理最后一个窗口
  if (windowFrames.length >= MIN_FRAMES) {
    const op = analyzeWindow(windowFrames);
    if (op) operations.push(op);
  }

  return operations;
}
