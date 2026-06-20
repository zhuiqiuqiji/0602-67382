## 1. 架构设计

```mermaid
flowchart TB
    "前端层 - Vue 3 + TypeScript" --> "状态管理层 - usePlayer / useGame / useTournament / useOnline"
    "状态管理层 - usePlayer / useGame / useTournament / useOnline" --> "物理引擎层 - 进食模拟(stomach/chew/swallow)"
    "物理引擎层 - 进食模拟(stomach/chew/swallow)" --> "AI引擎层 - 对手策略模拟"
    "AI引擎层 - 对手策略模拟" --> "视图层 - 各页面组件"
    "视图层 - 各页面组件" --> "动画层 - CSS动画 + 过渡效果"
    "前端层 - Vue 3 + TypeScript" --> "持久化层 - localStorage(选手属性)"
```

纯前端项目，无需后端服务。玩家属性通过localStorage持久化。

## 2. 技术说明

- 前端：Vue 3 + TypeScript + Tailwind CSS + Vite
- 初始化工具：vite-init（vue-ts模板）
- 状态管理：多个职责单一的composable（单例模式）
  - `usePlayer`：选手属性、经验、成长
  - `useGame`：单场比赛核心逻辑（进食物理、咀嚼/吞咽/喝水）
  - `useAI`：AI对手行为模拟
  - `useTournament`：锦标赛对阵、晋级
  - `useOnline`：模拟在线多人同步
- 持久化：localStorage（选手属性持久化）
- 后端：无
- 数据库：无

## 3. 路由定义

| 路由 | 用途 |
|------|------|
| / | 主大厅 - 模式选择、选手属性面板、食物选择 |
| /game | 比赛界面 - 核心进食玩法（支持单模式和AI对战） |
| /training | 训练模式 - 三种训练小游戏 |
| /tournament | 锦标赛 - 对阵图展示和比赛入口 |
| /online | 在线对战 - 4人同步实时对战 |
| /result | 结算界面 - 成绩、经验、晋级提示 |

## 4. API定义

不适用（纯前端项目）

## 5. 服务端架构图

不适用（纯前端项目）

## 6. 数据模型

### 6.1 选手属性模型

```mermaid
classDiagram
    class PlayerAttributes {
        +number stomachCapacity
        +number chewSpeed
        +number willpower
        +number stomachExp
        +number chewExp
        +number willpowerExp
    }
    PlayerAttributes --> "每级10点经验满级"
```

### 6.2 食物模型

```mermaid
classDiagram
    class FoodType {
        <<enumeration>>
        HOTDOG
        RAMEN
        WING
        PIZZA
    }
    class FoodConfig {
        +string id
        +string emoji
        +string name
        +number bitesPerItem
        +number chewPerBite
        +number stomachPerBite
        +number swallowCooldownMs
        +number waterBoostMs
        +number scorePerItem
    }
    FoodConfig --> FoodType
```

### 6.3 AI对手模型

```mermaid
classDiagram
    class AIOpponent {
        +string id
        +string name
        +string emoji
        +AIStyle style
        +number stomachCapacity
        +number chewSpeed
        +number willpower
        +number chokeRate
        +number waterFrequency
    }
    class AIStyle {
        <<enumeration>>
        AGGRESSIVE
        STEADY
        STRATEGIC
        NOVICE
        LEGENDARY
        DARK_HORSE
    }
    AIOpponent --> AIStyle
```

### 6.4 进食物理参数（v2.0更新）

| 参数 | 默认值 | 受属性影响 | 说明 |
|------|--------|-----------|------|
| BASE_STOMACH_CAPACITY | 100 | 胃容量×10 | 胃总容量 |
| BASE_CHEW_EFFICIENCY | 1.0 | 咀嚼速度÷10 | 每次咀嚼效率倍率 |
| BASE_SWALLOW_SPEED | 1.0 | (20-意志力)÷20 | 吞咽冷却倍率（越小越快） |
| STOMACH_DIGEST_RATE | 0.5/s | 意志力影响 | 每秒消化胃容量 |
| BASE_CHOKE_CHANCE | 0% | 意志力负相关 | 咀嚼充足时噎住概率 |
| CHEW_TIME_BASE | 200ms | 咀嚼速度负相关 | 两次咀嚼的最小间隔 |

### 6.5 属性成长

| 属性 | 满级 | 每级效果 | 训练获取经验 |
|------|-----|---------|-------------|
| 胃容量 | 10级 | +10容量/级 | 胃容量训练 +1~3经验 |
| 咀嚼速度 | 10级 | +10%咀嚼效率/级 | 咀嚼训练 +1~3经验 |
| 意志力 | 10级 | -5%吞咽冷却/级，降低噎住率 | 意志力训练 +1~3经验 |
