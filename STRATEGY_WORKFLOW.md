# Strategy Creation and Management Workflow

## How to Create a Strategy for a Specific Index

### Step 1: Navigate to Strategies Page
1. Click on "Strategies" in the top navigation menu
2. You'll see three tabs: **My Strategies**, **Saved Strategies**, and **Chart & Backtesting**

### Step 2: Create New Strategy
1. Click on the **"Pine Script Editor"** tab (or the **"Saved Strategies"** tab first)
2. In the Saved Strategies section, click the **"New Strategy"** button
3. This will automatically switch you to the **Pine Script Editor** tab

### Step 3: Configure Strategy Details
In the Pine Script Editor, fill out:
- **Strategy Name**: Give your strategy a unique name (e.g., "NIFTY Momentum Strategy")
- **Category**: Choose from:
  - Custom
  - Momentum
  - Mean Reversion
  - Trend Following
  - Scalping
  - Swing Trading
- **Assigned Index**: Select the specific index you want this strategy to work with:
  - NIFTY50
  - BANKNIFTY
  - FINNIFTY
  - GOLD
  - CRUDEOIL
  - BITCOIN

### Step 4: Write Your Pine Script Code
1. Use the Monaco editor to write your Pine Script strategy
2. The editor provides syntax highlighting and code completion
3. Example starter code is provided for basic strategy structure

### Step 5: Save the Strategy
1. Click the **"Save Strategy"** button
2. Your strategy will be saved and appear in the **"Saved Strategies"** list
3. It will be tagged with the assigned index you selected

## How to Add Existing Strategy to Trade Section (Chart & Backtesting)

### Method 1: From Saved Strategies
1. Go to **"Saved Strategies"** tab
2. Find your strategy in the list
3. Click the **Play button** (▶️) on the strategy card
4. This automatically switches to **"Chart & Backtesting"** tab and selects your strategy

### Method 2: From Chart & Backtesting Tab
1. Go to **"Chart & Backtesting"** tab
2. **Select the Asset**: Click on the asset buttons at the top:
   - 📈 NIFTY50
   - 🏦 BANKNIFTY  
   - 💰 FINNIFTY
   - 🏅 GOLD
   - 🛢️ CRUDEOIL
   - ₿ BITCOIN

3. **Choose Strategy**: In the right sidebar under "Chart Strategies":
   - All your saved strategies will appear for the selected asset
   - Click on any strategy card to select it
   - The strategy will be highlighted with a blue border

4. **Run Backtest**: 
   - Select your preferred timeframe (1m, 5m, 15m, 1h, 4h, 1d)
   - Click **"Run Backtest"** button
   - Results will appear in the Performance Analysis section

## Strategy Management Tips

### Organizing Strategies by Index
- **Best Practice**: Name your strategies with the index prefix
  - "NIFTY_BullishBreakout"
  - "GOLD_TrendFollowing" 
  - "BITCOIN_ScalpingStrategy"

### Testing Strategies
1. **Always test first**: Use the backtesting feature before live trading
2. **Multiple timeframes**: Test your strategy on different timeframes
3. **Different market conditions**: Test on various date ranges

### Strategy Categories Explained
- **Custom**: Your own unique strategies
- **Momentum**: Strategies that follow price momentum
- **Mean Reversion**: Strategies that expect prices to return to average
- **Trend Following**: Strategies that follow market trends
- **Scalping**: Short-term, quick profit strategies
- **Swing Trading**: Medium-term position strategies

## Workflow Summary

```
Create Strategy → Save Strategy → Select Asset → Choose Strategy → Run Backtest → Analyze Results
      ↓              ↓              ↓              ↓              ↓              ↓
  Pine Editor    Saved List    Chart Tab     Strategy List   Performance    Trade Decisions
```

## Current Strategy Display Logic

**Important**: All your strategies now display for ALL assets in the Chart & Backtesting section. When you:

1. Select GOLD → All your strategies appear and can be tested on GOLD charts
2. Select BITCOIN → Same strategies appear and can be tested on BITCOIN charts  
3. Select any asset → Your complete strategy library is available

This allows you to test any strategy against any market to find the best combinations.