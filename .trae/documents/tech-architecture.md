## 1. 架构设计

```mermaid
flowchart TB
    "前端层 - Vue 3 + TypeScript" --> "状态管理层 - 游戏Store"
    "状态管理层 - 游戏Store" --> "游戏逻辑层 - 咀嚼/吞咽/喝水引擎"
    "游戏逻辑层 - 咀嚼/吞咽/喝水引擎" --> "视图层 - 比赛界面组件"
    "视图层 - 比赛界面组件" --> "动画层 - CSS动画 + 过渡效果"
```

纯前端项目，无需后端服务。

## 2. 技术说明

- 前端：Vue 3 + TypeScript + Tailwind CSS + Vite
- 初始化工具：vite-init（vue-ts模板）
- 状态管理：Vue 3 reactive/composables（无需Pinia，游戏状态逻辑集中在一个composable中）
- 后端：无
- 数据库：无

## 3. 路由定义

| 路由 | 用途 |
|------|------|
| / | 开始界面 - 游戏标题和开始按钮 |
| /game | 比赛界面 - 核心游戏玩法 |
| /result | 结算界面 - 最终成绩和评价 |

## 4. API定义

不适用（纯前端项目）

## 5. 服务端架构图

不适用（纯前端项目）

## 6. 数据模型

### 6.1 游戏状态模型

```mermaid
classDiagram
    class GameState {
        +number hotDogsEaten
        +number timeRemaining
        +GamePhase phase
        +MouthState mouthState
        +number chewCount
        +number chewRequired
        +number swallowCooldown
        +number waterLevel
        +boolean isChoking
        +number chokingTimer
    }
    class GamePhase {
        <<enumeration>>
        IDLE
        PLAYING
        CHOKING
        ENDED
    }
    class MouthState {
        <<enumeration>>
        EMPTY
        BITTEN
        CHEWING
        READY_TO_SWALLOW
        SWALLOWING
        DRINKING
    }
    GameState --> GamePhase
    GameState --> MouthState
```

### 6.2 游戏参数定义

| 参数 | 值 | 说明 |
|------|-----|------|
| GAME_DURATION | 600 | 游戏总时长（秒）= 10分钟 |
| BITES_PER_HOTDOG | 3 | 每根热狗需要咬的口数 |
| CHEW_PER_BITE | 4 | 每口需要咀嚼的次数 |
| SWALLOW_COOLDOWN | 1500 | 吞咽冷却时间（毫秒） |
| WATER_DRINK_TIME | 2000 | 喝水耗时（毫秒） |
| WATER_SWALLOW_BOOST | 800 | 喝水减少的吞咽冷却（毫秒） |
| CHOKING_DURATION | 3000 | 噎住持续时间（毫秒） |
| MIN_CHEW_TO_SWALLOW | 2 | 允许吞咽的最低咀嚼次数 |
| WATER_MAX | 5 | 水杯最大水量 |
| WATER_REFILL_AMOUNT | 1 | 每次喝水消耗的水量 |
