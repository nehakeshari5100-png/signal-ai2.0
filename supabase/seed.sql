-- TradeGPT Seed Data

-- Insert sample data for development/testing
INSERT INTO public.analysis_reports (user_id, symbol, analysis_type, summary, confidence, signals, time_frame)
VALUES
  ('00000000-0000-0000-0000-000000000001', 'AAPL', 'technical', 'Bullish engulfing pattern detected on daily timeframe with above-average volume. RSI showing momentum shift.', 87, '[{"type": "bullish", "indicator": "RSI", "description": "RSI crossing above 50", "strength": 0.8}, {"type": "bullish", "indicator": "Volume", "description": "Volume 2x average", "strength": 0.9}]', '1d'),
  ('00000000-0000-0000-0000-000000000001', 'NVDA', 'comprehensive', 'Strong buy signal across all timeframes. Technical breakout confirmed by fundamental growth catalysts.', 94, '[{"type": "bullish", "indicator": "MACD", "description": "MACD crossover bullish", "strength": 0.9}, {"type": "bullish", "indicator": "Earnings", "description": "Beat estimates 4 quarters", "strength": 0.95}]', '1w'),
  ('00000000-0000-0000-0000-000000000001', 'TSLA', 'sentiment', 'Mixed sentiment signals. Social media sentiment bearish but institutional interest remains high.', 42, '[{"type": "bearish", "indicator": "Social Sentiment", "description": "Negative social sentiment trend", "strength": 0.7}, {"type": "bullish", "indicator": "Institutional Flow", "description": "Increased institutional buying", "strength": 0.6}]', '1d'),
  ('00000000-0000-0000-0000-000000000001', 'AMD', 'fundamental', 'Undervalued based on PEG ratio. Strong free cash flow growth and expanding margins.', 76, '[{"type": "bullish", "indicator": "PEG Ratio", "description": "PEG below 1.5", "strength": 0.75}, {"type": "bullish", "indicator": "FCF Yield", "description": "FCF yield above sector median", "strength": 0.8}]', '1m'),
  ('00000000-0000-0000-0000-000000000001', 'MSFT', 'technical', 'Consolidation phase near resistance. Wait for breakout confirmation before entry.', 55, '[{"type": "neutral", "indicator": "Bollinger Bands", "description": "Price in middle band", "strength": 0.5}, {"type": "neutral", "indicator": "Volume", "description": "Volume declining", "strength": 0.4}]', '1d')
ON CONFLICT DO NOTHING;

INSERT INTO public.scan_results (user_id, symbol, name, price, change, change_percent, signal, confidence, reason)
VALUES
  ('00000000-0000-0000-0000-000000000001', 'NVDA', 'NVIDIA Corporation', 892.3400, 23.4500, 2.6340, 'buy', 91, 'Breakout above resistance with strong volume confirmation'),
  ('00000000-0000-0000-0000-000000000001', 'AAPL', 'Apple Inc.', 178.7200, 2.1500, 1.1540, 'buy', 87, 'Bullish engulfing pattern on daily timeframe'),
  ('00000000-0000-0000-0000-000000000001', 'AMD', 'Advanced Micro Devices', 162.4500, -1.3200, -0.8200, 'buy', 78, 'Support level hold with reversal pattern forming'),
  ('00000000-0000-0000-0000-000000000001', 'TSLA', 'Tesla Inc.', 245.6000, -3.5600, -1.4500, 'sell', 72, 'RSI divergence detected on weekly chart'),
  ('00000000-0000-0000-0000-000000000001', 'MSFT', 'Microsoft Corporation', 378.9100, 1.7800, 0.4530, 'hold', 65, 'Consolidation phase - wait for clear direction')
ON CONFLICT DO NOTHING;
