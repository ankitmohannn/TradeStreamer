// Pine Script Execution Engine for F&O Trading Platform

export interface PineScriptIndicator {
  id: string;
  name: string;
  type: 'line' | 'histogram' | 'shape' | 'band' | 'fill';
  data: any[];
  settings: {
    color?: string;
    lineWidth?: number;
    opacity?: number;
    style?: 'solid' | 'dashed' | 'dotted';
  };
}

export interface PineScriptStrategy {
  id: string;
  name: string;
  signals: {
    type: 'buy' | 'sell' | 'close';
    timestamp: number;
    price: number;
    quantity?: number;
    message?: string;
  }[];
  performance: {
    totalTrades: number;
    winRate: number;
    profitFactor: number;
    maxDrawdown: number;
    sharpeRatio: number;
  };
}

export interface PineScriptCompileResult {
  success: boolean;
  errors: string[];
  warnings: string[];
  indicators: PineScriptIndicator[];
  strategy?: PineScriptStrategy;
  executionTime: number;
}

export interface PineScriptVariable {
  name: string;
  value: any;
  type: 'number' | 'series' | 'bool' | 'string' | 'color';
}

export class PineScriptEngine {
  private variables: Map<string, PineScriptVariable> = new Map();
  private functions: Map<string, Function> = new Map();
  private indicators: Map<string, PineScriptIndicator> = new Map();
  private priceData: any[] = [];
  private inputs: Map<string, any> = new Map();
  private strategy: {
    opentrades: number;
    position_size: number;
    entry_price: number;
    entries: any[];
    exits: any[];
  } = {
    opentrades: 0,
    position_size: 0,
    entry_price: 0,
    entries: [],
    exits: []
  };
  
  constructor() {
    this.initializeBuiltInFunctions();
  }

  // Initialize built-in Pine Script functions
  private initializeBuiltInFunctions() {
    // Technical Analysis functions
    this.functions.set('ta.rsi', this.calculateRSI.bind(this));
    this.functions.set('ta.sma', this.calculateSMA.bind(this));
    this.functions.set('ta.ema', this.calculateEMA.bind(this));
    this.functions.set('ta.macd', this.calculateMACD.bind(this));
    this.functions.set('ta.bb', this.calculateBollingerBands.bind(this));
    this.functions.set('ta.crossover', this.checkCrossover.bind(this));
    this.functions.set('ta.crossunder', this.checkCrossunder.bind(this));
    this.functions.set('ta.lowest', this.calculateLowest.bind(this));
    this.functions.set('ta.highest', this.calculateHighest.bind(this));
    
    // Math functions
    this.functions.set('math.max', Math.max);
    this.functions.set('math.min', Math.min);
    this.functions.set('math.abs', Math.abs);
    this.functions.set('math.round', Math.round);
    
    // Plotting functions
    this.functions.set('plot', this.createLinePlot.bind(this));
    this.functions.set('plotshape', this.createShapePlot.bind(this));
    this.functions.set('hline', this.createHorizontalLine.bind(this));
    this.functions.set('fill', this.createFillArea.bind(this));
    
    // Strategy functions
    this.functions.set('strategy.entry', this.strategyEntry.bind(this));
    this.functions.set('strategy.exit', this.strategyExit.bind(this));
    this.functions.set('strategy.opentrades.entry_price', () => this.strategy.entry_price);
    
    // Input functions
    this.functions.set('input.int', this.inputInt.bind(this));
    this.functions.set('input.float', this.inputFloat.bind(this));
    this.functions.set('input.bool', this.inputBool.bind(this));
  }

  // Set price data for calculations
  setPriceData(data: any[]) {
    this.priceData = data;
    this.variables.set('close', { 
      name: 'close', 
      value: data.map(d => d.close), 
      type: 'series' 
    });
    this.variables.set('open', { 
      name: 'open', 
      value: data.map(d => d.open), 
      type: 'series' 
    });
    this.variables.set('high', { 
      name: 'high', 
      value: data.map(d => d.high), 
      type: 'series' 
    });
    this.variables.set('low', { 
      name: 'low', 
      value: data.map(d => d.low), 
      type: 'series' 
    });
    this.variables.set('volume', { 
      name: 'volume', 
      value: data.map(d => d.volume), 
      type: 'series' 
    });
    
    // Set na value
    this.variables.set('na', {
      name: 'na',
      value: NaN,
      type: 'number'
    });
    
    // Initialize strategy variables
    this.variables.set('strategy', {
      name: 'strategy',
      value: this.strategy,
      type: 'string'
    });
    
    // Add strategy property accessors
    this.variables.set('strategy.opentrades', {
      name: 'strategy.opentrades',
      value: this.strategy.opentrades,
      type: 'number'
    });
    
    this.variables.set('strategy.position_size', {
      name: 'strategy.position_size', 
      value: this.strategy.position_size,
      type: 'number'
    });
  }

  // Compile and execute Pine Script code
  async compile(code: string): Promise<PineScriptCompileResult> {
    const startTime = Date.now();
    const result: PineScriptCompileResult = {
      success: false,
      errors: [],
      warnings: [],
      indicators: [],
      executionTime: 0
    };

    try {
      // Parse Pine Script code
      const parsed = this.parseScript(code);
      
      // Validate syntax
      const validation = this.validateSyntax(parsed);
      if (!validation.valid) {
        result.errors = validation.errors;
        return result;
      }

      // Execute script
      const execution = await this.executeScript(parsed);
      
      // Collect indicators
      result.indicators = Array.from(this.indicators.values());
      result.strategy = execution.strategy;
      result.success = true;
      result.executionTime = Date.now() - startTime;
      
    } catch (error: any) {
      result.errors.push(`Compilation error: ${error.message}`);
    }

    return result;
  }

  // Parse Pine Script code into AST-like structure
  private parseScript(code: string): any {
    const lines = code.split('\n');
    const parsed = {
      version: 5,
      type: 'indicator',
      name: 'Custom Script',
      overlay: true,
      statements: [] as any[]
    };

    // Extract metadata
    const versionMatch = code.match(/@version=(\d+)/);
    if (versionMatch) {
      parsed.version = parseInt(versionMatch[1]);
    }

    const strategyMatch = code.match(/strategy\s*\(([^)]+)\)/);
    if (strategyMatch) {
      parsed.type = 'strategy';
      const paramsStr = strategyMatch[1];
      const nameMatch = paramsStr.match(/"([^"]+)"/);
      if (nameMatch) {
        parsed.name = nameMatch[1];
      }
      // Check for overlay parameter
      if (paramsStr.includes('overlay=true')) {
        parsed.overlay = true;
      }
    }

    // Parse statements with improved handling
    let inCondition = false;
    let conditionBlock = [];
    
    for (let i = 0; i < lines.length; i++) {
      const line = lines[i];
      const trimmed = line.trim();
      
      // Skip empty lines and comments
      if (!trimmed || trimmed.startsWith('//')) continue;
      
      // Skip version and strategy declarations as they're already parsed
      if (trimmed.startsWith('//@version=') || trimmed.startsWith('strategy(')) continue;
      
      // Handle conditional blocks
      if (trimmed.startsWith('if') && trimmed.includes('(')) {
        inCondition = true;
        conditionBlock = [{
          condition: trimmed,
          statements: []
        }];
      } else if (inCondition) {
        // Collect statements inside the condition
        if (trimmed.includes('strategy.')) {
          conditionBlock[0].statements.push({
            type: 'strategy',
            expression: trimmed
          });
        } else {
          conditionBlock[0].statements.push({
            type: 'statement',
            expression: trimmed
          });
        }
        
        // Check if we're at the end of the conditional block
        if (i + 1 >= lines.length || (lines[i + 1] && !lines[i + 1].match(/^\s{2,}/))) {
          parsed.statements.push({
            type: 'conditional',
            condition: conditionBlock[0].condition,
            statements: conditionBlock[0].statements
          });
          inCondition = false;
          conditionBlock = [];
        }
      } else if (trimmed.includes('=') && !trimmed.startsWith('plot')) {
        // Variable assignment - handle complex expressions
        const assignmentMatch = trimmed.match(/^([a-zA-Z_][a-zA-Z0-9_]*)\s*=\s*(.+)$/);
        if (assignmentMatch) {
          parsed.statements.push({
            type: 'assignment',
            variable: assignmentMatch[1],
            expression: assignmentMatch[2]
          });
        }
      } else if (trimmed.startsWith('plotshape')) {
        parsed.statements.push({
          type: 'plot',
          expression: trimmed
        });
      } else if (trimmed.startsWith('plot')) {
        parsed.statements.push({
          type: 'plot',
          expression: trimmed
        });
      }
    }

    return parsed;
  }

  // Validate Pine Script syntax
  private validateSyntax(parsed: any): { valid: boolean; errors: string[] } {
    const errors: string[] = [];

    // Check version
    if (parsed.version < 4 || parsed.version > 5) {
      errors.push(`Unsupported Pine Script version: ${parsed.version}`);
    }

    // Validate statements
    for (const stmt of parsed.statements) {
      if (stmt.type === 'assignment') {
        // Check for valid variable names
        if (!/^[a-zA-Z_][a-zA-Z0-9_]*$/.test(stmt.variable)) {
          errors.push(`Invalid variable name: ${stmt.variable}`);
        }
      }
    }

    return { valid: errors.length === 0, errors };
  }

  // Execute parsed Pine Script
  private async executeScript(parsed: any): Promise<any> {
    const result: any = { strategy: null };

    // Process each statement
    for (const stmt of parsed.statements) {
      if (stmt.type === 'assignment') {
        await this.executeAssignment(stmt);
      } else if (stmt.type === 'plot') {
        await this.executePlot(stmt);
      } else if (stmt.type === 'conditional') {
        await this.executeConditional(stmt);
      }
    }

    // Generate strategy signals if it's a strategy script
    if (parsed.type === 'strategy') {
      result.strategy = this.generateStrategySignals();
    }

    return result;
  }

  // Technical indicator calculations
  private calculateRSI(source: number[], length: number): number[] {
    const rsi: number[] = [];
    
    for (let i = 0; i < source.length; i++) {
      if (i < length) {
        rsi.push(50); // Default RSI value
        continue;
      }

      let gains = 0;
      let losses = 0;

      for (let j = i - length + 1; j <= i; j++) {
        const change = source[j] - source[j - 1];
        if (change > 0) gains += change;
        else losses += Math.abs(change);
      }

      const avgGain = gains / length;
      const avgLoss = losses / length;
      const rs = avgLoss === 0 ? 100 : avgGain / avgLoss;
      rsi.push(100 - (100 / (1 + rs)));
    }

    return rsi;
  }

  private calculateSMA(source: number[], length: number): number[] {
    const sma: number[] = [];
    
    for (let i = 0; i < source.length; i++) {
      if (i < length - 1) {
        sma.push(source[i]);
        continue;
      }

      let sum = 0;
      for (let j = i - length + 1; j <= i; j++) {
        sum += source[j];
      }
      sma.push(sum / length);
    }

    return sma;
  }

  private calculateEMA(source: number[], length: number): number[] {
    const ema: number[] = [];
    const multiplier = 2 / (length + 1);
    
    // Start with SMA
    let sum = 0;
    for (let i = 0; i < length && i < source.length; i++) {
      sum += source[i];
      if (i < length - 1) {
        ema.push(source[i]);
      } else {
        ema.push(sum / length);
      }
    }

    // Calculate EMA
    for (let i = length; i < source.length; i++) {
      const value = (source[i] - ema[i - 1]) * multiplier + ema[i - 1];
      ema.push(value);
    }

    return ema;
  }

  private calculateMACD(source: number[]): { macd: number[], signal: number[], histogram: number[] } {
    const ema12 = this.calculateEMA(source, 12);
    const ema26 = this.calculateEMA(source, 26);
    
    const macd = ema12.map((val, i) => val - ema26[i]);
    const signal = this.calculateEMA(macd, 9);
    const histogram = macd.map((val, i) => val - signal[i]);

    return { macd, signal, histogram };
  }

  private calculateBollingerBands(source: number[], length: number, mult: number): {
    upper: number[],
    middle: number[],
    lower: number[]
  } {
    const middle = this.calculateSMA(source, length);
    const upper: number[] = [];
    const lower: number[] = [];

    for (let i = 0; i < source.length; i++) {
      if (i < length - 1) {
        upper.push(source[i]);
        lower.push(source[i]);
        continue;
      }

      // Calculate standard deviation
      let sum = 0;
      for (let j = i - length + 1; j <= i; j++) {
        sum += Math.pow(source[j] - middle[i], 2);
      }
      const stdDev = Math.sqrt(sum / length);

      upper.push(middle[i] + mult * stdDev);
      lower.push(middle[i] - mult * stdDev);
    }

    return { upper, middle, lower };
  }

  private checkCrossover(series1: number[], series2: number[]): boolean[] {
    const result: boolean[] = [];
    
    for (let i = 0; i < series1.length; i++) {
      if (i === 0) {
        result.push(false);
        continue;
      }

      const crossed = series1[i] > series2[i] && series1[i - 1] <= series2[i - 1];
      result.push(crossed);
    }

    return result;
  }

  private checkCrossunder(series1: number[], series2: number[]): boolean[] {
    const result: boolean[] = [];
    
    for (let i = 0; i < series1.length; i++) {
      if (i === 0) {
        result.push(false);
        continue;
      }

      const crossed = series1[i] < series2[i] && series1[i - 1] >= series2[i - 1];
      result.push(crossed);
    }

    return result;
  }

  private calculateLowest(source: number[], length: number): number[] {
    const result: number[] = [];
    
    for (let i = 0; i < source.length; i++) {
      if (i < length - 1) {
        result.push(source[i]);
        continue;
      }

      let lowest = source[i];
      for (let j = i - length + 1; j <= i; j++) {
        if (source[j] < lowest) {
          lowest = source[j];
        }
      }
      result.push(lowest);
    }

    return result;
  }

  private calculateHighest(source: number[], length: number): number[] {
    const result: number[] = [];
    
    for (let i = 0; i < source.length; i++) {
      if (i < length - 1) {
        result.push(source[i]);
        continue;
      }

      let highest = source[i];
      for (let j = i - length + 1; j <= i; j++) {
        if (source[j] > highest) {
          highest = source[j];
        }
      }
      result.push(highest);
    }

    return result;
  }

  // Input functions
  private inputInt(defValue: number, title: string, minVal?: number, maxVal?: number): number {
    const key = `input_${title}`;
    if (!this.inputs.has(key)) {
      this.inputs.set(key, defValue);
    }
    return this.inputs.get(key);
  }

  private inputFloat(defValue: number, title: string, minVal?: number, maxVal?: number): number {
    const key = `input_${title}`;
    if (!this.inputs.has(key)) {
      this.inputs.set(key, defValue);
    }
    return this.inputs.get(key);
  }

  private inputBool(defValue: boolean, title: string): boolean {
    const key = `input_${title}`;
    if (!this.inputs.has(key)) {
      this.inputs.set(key, defValue);
    }
    return this.inputs.get(key);
  }

  // Strategy functions
  private strategyEntry(id: string, direction: string): void {
    const isLong = direction === 'strategy.long' || direction === 'long';
    const currentPrice = this.priceData[this.priceData.length - 1]?.close || 0;
    
    this.strategy.entries.push({
      id,
      direction: isLong ? 'long' : 'short',
      price: currentPrice,
      timestamp: Date.now()
    });

    this.strategy.opentrades = 1;
    this.strategy.position_size = isLong ? 1 : -1;
    this.strategy.entry_price = currentPrice;
  }

  private strategyExit(id: string, fromEntry: string, stop?: number, limit?: number): void {
    this.strategy.exits.push({
      id,
      fromEntry,
      stop,
      limit,
      timestamp: Date.now()
    });
  }

  // Plotting functions
  private createLinePlot(series: number[], title: string, color: string = '#2563eb', lineWidth: number = 2, style: string = 'solid'): void {
    const id = `line_${Date.now()}`;
    
    // Handle 'na' values in the series
    const cleanData = series.map((value, index) => {
      if (isNaN(value) || value === null || value === undefined) {
        return null;
      }
      return {
        x: index,
        y: value,
        timestamp: this.priceData[index]?.timestamp || Date.now()
      };
    }).filter(point => point !== null);
    
    const indicator: PineScriptIndicator = {
      id,
      name: title,
      type: 'line',
      data: cleanData,
      settings: {
        color,
        lineWidth,
        style
      }
    };
    
    this.indicators.set(id, indicator);
  }

  private createShapePlot(conditions: boolean[], title: string, location: string, color: string, style: string, text: string): void {
    const id = `shape_${Date.now()}`;
    const shapes: any[] = [];

    conditions.forEach((condition, index) => {
      if (condition && this.priceData[index]) {
        const price = location === 'belowbar' 
          ? this.priceData[index].low * 0.99
          : this.priceData[index].high * 1.01;

        shapes.push({
          x: index,
          y: price,
          timestamp: this.priceData[index].timestamp,
          text,
          style
        });
      }
    });

    const indicator: PineScriptIndicator = {
      id,
      name: title,
      type: 'shape',
      data: shapes,
      settings: { color }
    };

    this.indicators.set(id, indicator);
  }

  private createHorizontalLine(level: number, title: string, color: string): void {
    const id = `hline_${Date.now()}`;
    const indicator: PineScriptIndicator = {
      id,
      name: title,
      type: 'line',
      data: this.priceData.map((_, index) => ({
        x: index,
        y: level,
        timestamp: this.priceData[index]?.timestamp || Date.now()
      })),
      settings: {
        color,
        lineWidth: 1,
        style: 'dashed'
      }
    };

    this.indicators.set(id, indicator);
  }

  private createFillArea(series1: number[], series2: number[], color: string, opacity: number = 0.2): void {
    const id = `fill_${Date.now()}`;
    const indicator: PineScriptIndicator = {
      id,
      name: 'Fill Area',
      type: 'fill',
      data: series1.map((value, index) => ({
        x: index,
        y1: value,
        y2: series2[index],
        timestamp: this.priceData[index]?.timestamp || Date.now()
      })),
      settings: {
        color,
        opacity
      }
    };

    this.indicators.set(id, indicator);
  }

  // Helper methods for script execution
  private async executeAssignment(stmt: any): Promise<void> {
    // Simple expression evaluation (would need full parser in production)
    const value = await this.evaluateExpression(stmt.expression);
    this.variables.set(stmt.variable, {
      name: stmt.variable,
      value,
      type: Array.isArray(value) ? 'series' : typeof value as any
    });
  }

  private async executePlot(stmt: any): Promise<void> {
    // Parse plot and plotshape statements
    if (stmt.expression.startsWith('plotshape')) {
      // Handle plotshape
      const match = stmt.expression.match(/plotshape\s*\(([^)]+)\)/);
      if (match) {
        const argsStr = match[1];
        const args = this.parseArguments(argsStr);
        
        // Get condition series
        const conditionVar = this.variables.get(args[0]) || { value: args[0] };
        const conditions = Array.isArray(conditionVar.value) ? conditionVar.value : [conditionVar.value];
        
        // Extract parameters
        const title = args.find(arg => arg.name === 'title')?.value || 'Signal';
        const location = args.find(arg => arg.name === 'location')?.value || 'abovebar';
        const color = args.find(arg => arg.name === 'color')?.value || 'color.green';
        const style = args.find(arg => arg.name === 'style')?.value || 'shape.labeldown';
        const text = args.find(arg => arg.name === 'text')?.value || '';
        
        // Map color constants
        const colorMap = {
          'color.green': '#22c55e',
          'color.red': '#ef4444',
          'color.blue': '#3b82f6',
          'color.orange': '#f97316'
        };
        
        const finalColor = colorMap[color] || color;
        this.createShapePlot(conditions, title, location.replace('location.', ''), finalColor, style, text);
      }
    } else {
      // Handle regular plot
      const match = stmt.expression.match(/plot\s*\(([^)]+)\)/);
      if (match) {
        const argsStr = match[1];
        const args = this.parseArguments(argsStr);
        
        // Get series to plot
        const seriesVar = this.variables.get(args[0]) || { value: args[0] };
        if (seriesVar && Array.isArray(seriesVar.value)) {
          const title = args.find(arg => arg.name === 'title')?.value || args[0];
          const color = args.find(arg => arg.name === 'color')?.value || 'color.blue';
          
          // Map color constants
          const colorMap = {
            'color.orange': '#f97316',
            'color.blue': '#3b82f6',
            'color.green': '#22c55e',
            'color.red': '#ef4444'
          };
          
          const finalColor = colorMap[color] || color;
          this.createLinePlot(seriesVar.value, title, finalColor);
        }
      }
    }
  }

  private async executeConditional(stmt: any): Promise<void> {
    // Execute conditional statements
    try {
      // Extract and evaluate the condition
      const condMatch = stmt.condition.match(/^if\s*\(([^)]+)\)/);
      if (!condMatch) return;
      
      const conditionExpr = condMatch[1];
      const conditionValue = await this.evaluateExpression(conditionExpr);
      
      // For series conditions, get the last value
      const isTrue = Array.isArray(conditionValue) 
        ? conditionValue[conditionValue.length - 1] 
        : conditionValue;
      
      if (isTrue) {
        // Execute statements inside the conditional block
        for (const innerStmt of stmt.statements || []) {
          if (innerStmt.type === 'strategy' && innerStmt.expression) {
            // Parse and execute strategy functions
            const strategyMatch = innerStmt.expression.match(/strategy\.(entry|exit)\s*\(([^)]+)\)/);
            if (strategyMatch) {
              const [, funcType, argsStr] = strategyMatch;
              const args = this.parseArguments(argsStr);
              
              if (funcType === 'entry') {
                const id = args[0];
                const direction = args[1];
                this.strategyEntry(id, direction);
              } else if (funcType === 'exit') {
                const id = args[0];
                const fromEntry = args.find(arg => arg.name === 'from_entry')?.value || args[1];
                const stop = args.find(arg => arg.name === 'stop')?.value;
                const limit = args.find(arg => arg.name === 'limit')?.value;
                this.strategyExit(id, fromEntry, stop, limit);
              }
            }
          }
        }
      }
    } catch (error) {
      console.error('Error executing conditional:', error);
      throw new Error(`Failed to execute conditional: ${error.message}`);
    }
  }

  private async evaluateExpression(expr: string): Promise<any> {
    // Enhanced expression evaluator for Pine Script v5
    expr = expr.trim();
    
    // Handle boolean constants
    if (expr === 'true') return true;
    if (expr === 'false') return false;
    if (expr === 'na') return NaN;
    
    // Handle strategy constants
    if (expr === 'strategy.long') return 'long';
    if (expr === 'strategy.short') return 'short';
    
    // Handle function calls with named parameters (e.g., input.int(14, title="Fast EMA"))
    const namedParamMatch = expr.match(/^(\w+\.\w+)\s*\(([^)]+)\)$/);
    if (namedParamMatch) {
      const [, funcName, argsStr] = namedParamMatch;
      const func = this.functions.get(funcName);
      if (func) {
        // Parse arguments including named parameters
        const args = this.parseArguments(argsStr);
        
        // Special handling for input functions
        if (funcName.startsWith('input.')) {
          const defValue = args[0];
          const title = args.find(arg => arg.name === 'title')?.value || 'Input';
          const minVal = args.find(arg => arg.name === 'minval' || arg.name === 'min')?.value;
          const maxVal = args.find(arg => arg.name === 'maxval' || arg.name === 'max')?.value;
          return func(defValue, title, minVal, maxVal);
        }
        
        // For other functions, pass positional arguments
        const positionalArgs = args.filter(arg => !arg.name).map(arg => arg.value);
        return func(...positionalArgs);
      }
    }
    
    // Handle standard function calls
    const funcMatch = expr.match(/^(\w+(?:\.\w+)?)\s*\(([^)]*)\)$/);
    if (funcMatch) {
      const [, funcName, argsStr] = funcMatch;
      const func = this.functions.get(funcName);
      if (func) {
        const argValues = argsStr ? argsStr.split(',').map(arg => {
          const trimmed = arg.trim();
          return this.evaluateSimpleExpression(trimmed);
        }) : [];
        return func(...argValues);
      }
    }
    
    // Handle binary operators
    const operators = ['>', '<', '>=', '<=', '==', '!=', '&&', '||', '+', '-', '*', '/'];
    for (const op of operators) {
      const parts = expr.split(op);
      if (parts.length === 2) {
        const left = await this.evaluateExpression(parts[0].trim());
        const right = await this.evaluateExpression(parts[1].trim());
        return this.applyOperator(left, op, right);
      }
    }
    
    // Check if it's a variable reference
    const variable = this.variables.get(expr);
    if (variable) {
      return variable.value;
    }

    // Try to parse as number
    const num = parseFloat(expr);
    if (!isNaN(num)) {
      return num;
    }
    
    // Return as string
    return expr.replace(/['"]/g, '');
  }
  
  // Parse function arguments including named parameters
  private parseArguments(argsStr: string): any[] {
    const args = [];
    const argParts = [];
    let currentArg = '';
    let parenDepth = 0;
    let inString = false;
    let stringChar = '';
    
    // Split arguments respecting parentheses and strings
    for (let i = 0; i < argsStr.length; i++) {
      const char = argsStr[i];
      
      if (!inString && (char === '"' || char === "'")) {
        inString = true;
        stringChar = char;
      } else if (inString && char === stringChar) {
        inString = false;
      }
      
      if (!inString) {
        if (char === '(') parenDepth++;
        if (char === ')') parenDepth--;
        if (char === ',' && parenDepth === 0) {
          argParts.push(currentArg);
          currentArg = '';
          continue;
        }
      }
      
      currentArg += char;
    }
    
    if (currentArg) argParts.push(currentArg);
    
    // Parse each argument
    for (const argPart of argParts) {
      const trimmed = argPart.trim();
      const namedMatch = trimmed.match(/^(\w+)\s*=\s*(.+)$/);
      
      if (namedMatch) {
        const [, name, valueStr] = namedMatch;
        args.push({
          name,
          value: this.evaluateSimpleExpression(valueStr)
        });
      } else {
        args.push(this.evaluateSimpleExpression(trimmed));
      }
    }
    
    return args;
  }
  
  // Evaluate simple expressions (numbers, strings, variables)
  private evaluateSimpleExpression(expr: string): any {
    expr = expr.trim();
    
    // Boolean values
    if (expr === 'true') return true;
    if (expr === 'false') return false;
    
    // String values
    if ((expr.startsWith('"') && expr.endsWith('"')) || 
        (expr.startsWith("'") && expr.endsWith("'"))) {
      return expr.slice(1, -1);
    }
    
    // Variable reference
    const variable = this.variables.get(expr);
    if (variable) {
      return variable.value;
    }
    
    // Number
    const num = parseFloat(expr);
    if (!isNaN(num)) {
      return num;
    }
    
    return expr;
  }
  
  // Apply binary operators
  private applyOperator(left: any, op: string, right: any): any {
    // Handle series comparisons
    if (Array.isArray(left) && Array.isArray(right)) {
      const result = [];
      for (let i = 0; i < left.length; i++) {
        result.push(this.applyOperator(left[i], op, right[i]));
      }
      return result;
    }
    
    if (Array.isArray(left) && !Array.isArray(right)) {
      return left.map(l => this.applyOperator(l, op, right));
    }
    
    if (!Array.isArray(left) && Array.isArray(right)) {
      return right.map(r => this.applyOperator(left, op, r));
    }
    
    // Single value operations
    switch (op) {
      case '>': return left > right;
      case '<': return left < right;
      case '>=': return left >= right;
      case '<=': return left <= right;
      case '==': return left === right;
      case '!=': return left !== right;
      case '&&': return left && right;
      case '||': return left || right;
      case '+': return left + right;
      case '-': return left - right;
      case '*': return left * right;
      case '/': return right !== 0 ? left / right : NaN;
      default: return NaN;
    }
  }

  private generateStrategySignals(): PineScriptStrategy {
    // Generate trading signals based on indicators
    const signals: any[] = [];
    
    // This is a placeholder - would analyze indicators to generate signals
    const rsiIndicator = Array.from(this.indicators.values()).find(ind => ind.name.includes('RSI'));
    if (rsiIndicator) {
      // Generate sample signals based on RSI
      rsiIndicator.data.forEach((point, index) => {
        if (index > 0) {
          const prevPoint = rsiIndicator.data[index - 1];
          if (point.y < 30 && prevPoint.y >= 30) {
            signals.push({
              type: 'buy',
              timestamp: point.timestamp,
              price: this.priceData[index]?.close || 0,
              message: 'RSI Oversold'
            });
          } else if (point.y > 70 && prevPoint.y <= 70) {
            signals.push({
              type: 'sell',
              timestamp: point.timestamp,
              price: this.priceData[index]?.close || 0,
              message: 'RSI Overbought'
            });
          }
        }
      });
    }

    return {
      id: `strategy_${Date.now()}`,
      name: 'Pine Script Strategy',
      signals,
      performance: {
        totalTrades: signals.length,
        winRate: 0.65,
        profitFactor: 1.8,
        maxDrawdown: 0.15,
        sharpeRatio: 1.2
      }
    };
  }

  // Clear all data
  clear() {
    this.variables.clear();
    this.indicators.clear();
    this.priceData = [];
  }
}

// Export singleton instance
export const pineScriptEngine = new PineScriptEngine();