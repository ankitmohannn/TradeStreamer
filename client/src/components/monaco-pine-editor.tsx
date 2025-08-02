import React, { useRef, useEffect } from 'react';
import Editor from '@monaco-editor/react';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Code, FileText, Save, Play } from "lucide-react";

interface MonacoPineEditorProps {
  value: string;
  onChange: (value: string) => void;
  height?: number;
  theme?: 'light' | 'dark';
  readOnly?: boolean;
  strategyName?: string;
  timeframe?: string;
  broker?: string;
  onSave?: () => void;
  onRun?: () => void;
}

// Pine Script language configuration for Monaco
const pineScriptLanguageConfig = {
  id: 'pinescript',
  extensions: ['.pine'],
  aliases: ['Pine Script', 'pinescript'],
  mimetypes: ['text/x-pinescript'],
  keywords: [
    // Version and strategy declarations
    'version', 'strategy', 'indicator', 'library', 'study',
    
    // Input functions
    'input', 'input.int', 'input.float', 'input.bool', 'input.string', 'input.symbol', 'input.timeframe', 'input.session', 'input.source', 'input.color',
    
    // Technical analysis functions
    'ta.sma', 'ta.ema', 'ta.wma', 'ta.rma', 'ta.vwma', 'ta.swma', 'ta.alma', 'ta.hma',
    'ta.rsi', 'ta.macd', 'ta.stoch', 'ta.bb', 'ta.atr', 'ta.adx', 'ta.cci', 'ta.mfi',
    'ta.roc', 'ta.tsi', 'ta.dmi', 'ta.supertrend', 'ta.sar', 'ta.linreg', 'ta.dev',
    'ta.correlation', 'ta.percentile_linear_interpolation', 'ta.percentile_nearest_rank',
    'ta.cross', 'ta.crossover', 'ta.crossunder', 'ta.barssince', 'ta.valuewhen',
    'ta.highest', 'ta.lowest', 'ta.highestbars', 'ta.lowestbars', 'ta.pivot_point_levels',
    
    // Strategy functions
    'strategy.entry', 'strategy.exit', 'strategy.close', 'strategy.close_all',
    'strategy.cancel', 'strategy.cancel_all', 'strategy.risk.allow_entry_in',
    'strategy.risk.max_position_size', 'strategy.risk.max_intraday_filled_orders',
    'strategy.risk.max_intraday_loss', 'strategy.risk.max_position_size',
    
    // Built-in variables
    'open', 'high', 'low', 'close', 'volume', 'time', 'timeframe', 'syminfo', 'barstate',
    'session', 'ticker', 'timenow', 'year', 'month', 'weekofyear', 'dayofmonth', 'dayofweek',
    'hour', 'minute', 'second',
    
    // Constants
    'strategy.long', 'strategy.short', 'strategy.direction.long', 'strategy.direction.short',
    'strategy.direction.all', 'strategy.percent_of_equity', 'strategy.fixed', 'strategy.cash',
    'color.red', 'color.green', 'color.blue', 'color.yellow', 'color.white', 'color.black',
    'color.gray', 'color.silver', 'color.maroon', 'color.lime', 'color.olive', 'color.navy',
    'color.purple', 'color.teal', 'color.fuchsia', 'color.aqua',
    
    // Control structures
    'if', 'else', 'for', 'while', 'break', 'continue', 'switch', 'in', 'is', 'not', 'and', 'or',
    'true', 'false', 'na', 'null',
    
    // Functions
    'plot', 'plotshape', 'plotchar', 'plotcandle', 'plotbar', 'bgcolor', 'hline', 'fill',
    'alertcondition', 'barcolor', 'label.new', 'label.set_text', 'label.set_color',
    'line.new', 'line.set_x1', 'line.set_y1', 'line.set_x2', 'line.set_y2',
    'table.new', 'table.cell', 'array.new', 'array.push', 'array.pop', 'array.get', 'array.set',
    'map.new', 'map.put', 'map.get', 'request.security', 'request.dividends', 'request.splits',
    
    // Math functions
    'math.abs', 'math.acos', 'math.asin', 'math.atan', 'math.ceil', 'math.cos', 'math.exp',
    'math.floor', 'math.log', 'math.log10', 'math.max', 'math.min', 'math.pow', 'math.round',
    'math.sign', 'math.sin', 'math.sqrt', 'math.tan', 'math.todegrees', 'math.toradians',
    
    // String functions
    'str.tostring', 'str.tonumber', 'str.length', 'str.substring', 'str.contains', 'str.pos',
    'str.replace', 'str.replace_all', 'str.split', 'str.format'
  ],
  
  operators: [
    '=', '>', '<', '!', '~', '?', ':', '==', '<=', '>=', '!=',
    '&&', '||', '++', '--', '+', '-', '*', '/', '&', '|', '^', '%',
    '<<', '>>', '>>>', '+=', '-=', '*=', '/=', '&=', '|=', '^=',
    '%=', '<<=', '>>=', '>>>='
  ],
  
  symbols: [
    '[', ']', '{', '}', '(', ')', '.', ',', ';', '@'
  ],
  
  escapes: /\\(?:[abfnrtv\\"']|x[0-9A-Fa-f]{1,4}|u[0-9A-Fa-f]{4}|U[0-9A-Fa-f]{8})/,
  
  tokenizer: {
    root: [
      // Comments
      [/\/\/.*$/, 'comment'],
      [/\/\*/, 'comment', '@comment'],
      
      // Strings
      [/"([^"\\]|\\.)*$/, 'string.invalid'],
      [/"/, 'string', '@string'],
      [/'([^'\\]|\\.)*$/, 'string.invalid'],
      [/'/, 'string', '@string_single'],
      
      // Numbers
      [/\d*\.\d+([eE][\-+]?\d+)?/, 'number.float'],
      [/\d+/, 'number'],
      
      // Identifiers and keywords
      [/[a-zA-Z_]\w*/, {
        cases: {
          '@keywords': 'keyword',
          '@default': 'identifier'
        }
      }],
      
      // Whitespace
      [/[ \t\r\n]+/, ''],
      
      // Operators and symbols
      [/[{}()\[\]]/, '@brackets'],
      [/[<>]=?/, 'operator'],
      [/[!=]==?/, 'operator'],
      [/=>/, 'operator'],
      [/[+\-*/%&|^!~?:=]/, 'operator'],
      [/[;,.]/, 'delimiter'],
    ],
    
    comment: [
      [/[^\/*]+/, 'comment'],
      [/\*\//, 'comment', '@pop'],
      [/[\/*]/, 'comment']
    ],
    
    string: [
      [/[^\\"]+/, 'string'],
      [/@escapes/, 'string.escape'],
      [/\\./, 'string.escape.invalid'],
      [/"/, 'string', '@pop']
    ],
    
    string_single: [
      [/[^\\']+/, 'string'],
      [/@escapes/, 'string.escape'],
      [/\\./, 'string.escape.invalid'],
      [/'/, 'string', '@pop']
    ]
  }
};

export default function MonacoPineEditor({
  value,
  onChange,
  height = 400,
  theme = 'light',
  readOnly = false,
  strategyName,
  timeframe,
  broker,
  onSave,
  onRun
}: MonacoPineEditorProps) {
  const editorRef = useRef<any>(null);

  const handleEditorDidMount = (editor: any, monaco: any) => {
    editorRef.current = editor;

    // Register Pine Script language if not already registered
    if (!monaco.languages.getLanguages().find((lang: any) => lang.id === 'pinescript')) {
      monaco.languages.register({ id: 'pinescript' });
      monaco.languages.setMonarchTokensProvider('pinescript', pineScriptLanguageConfig);
      
      // Set language configuration
      monaco.languages.setLanguageConfiguration('pinescript', {
        comments: {
          lineComment: '//',
          blockComment: ['/*', '*/']
        },
        brackets: [
          ['{', '}'],
          ['[', ']'],
          ['(', ')']
        ],
        autoClosingPairs: [
          { open: '{', close: '}' },
          { open: '[', close: ']' },
          { open: '(', close: ')' },
          { open: '"', close: '"' },
          { open: "'", close: "'" }
        ],
        surroundingPairs: [
          { open: '{', close: '}' },
          { open: '[', close: ']' },
          { open: '(', close: ')' },
          { open: '"', close: '"' },
          { open: "'", close: "'" }
        ]
      });

      // Define custom theme for Pine Script
      monaco.editor.defineTheme('pine-theme', {
        base: theme === 'dark' ? 'vs-dark' : 'vs',
        inherit: true,
        rules: [
          { token: 'keyword', foreground: '569cd6', fontStyle: 'bold' },
          { token: 'string', foreground: 'ce9178' },
          { token: 'comment', foreground: '6a9955', fontStyle: 'italic' },
          { token: 'number', foreground: 'b5cea8' },
          { token: 'operator', foreground: 'd4d4d4' },
          { token: 'identifier', foreground: '9cdcfe' }
        ],
        colors: {
          'editor.background': theme === 'dark' ? '#1e1e1e' : '#ffffff',
          'editor.foreground': theme === 'dark' ? '#d4d4d4' : '#000000'
        }
      });
    }

    // Set editor options
    editor.updateOptions({
      fontSize: 14,
      fontFamily: 'JetBrains Mono, Consolas, Monaco, "Courier New", monospace',
      lineNumbers: 'on',
      minimap: { enabled: true },
      scrollBeyondLastLine: false,
      wordWrap: 'on',
      automaticLayout: true,
      tabSize: 4,
      insertSpaces: true,
      renderWhitespace: 'selection',
      renderControlCharacters: true,
      folding: true,
      foldingStrategy: 'indentation',
      showFoldingControls: 'always'
    });
  };

  const handleEditorChange = (newValue: string | undefined) => {
    if (newValue !== undefined) {
      onChange(newValue);
    }
  };

  // Keyboard shortcuts
  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.ctrlKey || e.metaKey) {
      if (e.key === 's') {
        e.preventDefault();
        onSave?.();
      } else if (e.key === 'Enter') {
        e.preventDefault();
        onRun?.();
      }
    }
  };

  return (
    <Card className="border-slate-200 shadow-sm">
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between">
          <CardTitle className="flex items-center space-x-2">
            <Code className="h-5 w-5 text-blue-600" />
            <span>Pine Script Editor</span>
          </CardTitle>
          <div className="flex items-center space-x-2">
            {strategyName && (
              <Badge variant="outline" className="text-xs">
                <FileText className="h-3 w-3 mr-1" />
                {strategyName}
              </Badge>
            )}
            {timeframe && (
              <Badge variant="secondary" className="text-xs">
                {timeframe}
              </Badge>
            )}
            {broker && (
              <Badge variant="default" className="text-xs bg-green-600">
                {broker.toUpperCase()}
              </Badge>
            )}
          </div>
        </div>
        <div className="flex items-center justify-between">
          <p className="text-sm text-slate-600">
            Use Ctrl+S to save, Ctrl+Enter to run backtest
          </p>
          <div className="flex space-x-2">
            {onSave && (
              <button
                onClick={onSave}
                className="flex items-center space-x-1 px-2 py-1 text-xs bg-blue-50 hover:bg-blue-100 text-blue-600 rounded-md transition-colors"
              >
                <Save className="h-3 w-3" />
                <span>Save</span>
              </button>
            )}
            {onRun && (
              <button
                onClick={onRun}
                className="flex items-center space-x-1 px-2 py-1 text-xs bg-green-50 hover:bg-green-100 text-green-600 rounded-md transition-colors"
              >
                <Play className="h-3 w-3" />
                <span>Run</span>
              </button>
            )}
          </div>
        </div>
      </CardHeader>
      <CardContent className="p-0">
        <div 
          className="border border-slate-200 rounded-b-lg overflow-hidden"
          onKeyDown={handleKeyDown}
        >
          <Editor
            height={height}
            language="pinescript"
            theme="pine-theme"
            value={value}
            onChange={handleEditorChange}
            onMount={handleEditorDidMount}
            options={{
              readOnly,
              selectOnLineNumbers: true,
              roundedSelection: false,
              cursorStyle: 'line',
              automaticLayout: true,
              glyphMargin: true,
              folding: true,
              lineNumbersMinChars: 3,
              scrollbar: {
                useShadows: false,
                verticalHasArrows: true,
                horizontalHasArrows: true,
                vertical: 'visible',
                horizontal: 'visible',
                verticalScrollbarSize: 17,
                horizontalScrollbarSize: 17,
                arrowSize: 30
              }
            }}
          />
        </div>
      </CardContent>
    </Card>
  );
}