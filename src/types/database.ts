export interface Database {
  public: {
    Tables: {
      profiles: {
        Row: {
          id: string;
          email: string;
          full_name: string | null;
          avatar_url: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id: string;
          email: string;
          full_name?: string | null;
          avatar_url?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          email?: string;
          full_name?: string | null;
          avatar_url?: string | null;
          created_at?: string;
          updated_at?: string;
        };
      };
      watchlists: {
        Row: {
          id: string;
          user_id: string;
          name: string;
          description: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          user_id: string;
          name: string;
          description?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          user_id?: string;
          name?: string;
          description?: string | null;
          created_at?: string;
          updated_at?: string;
        };
      };
      watchlist_symbols: {
        Row: {
          id: string;
          watchlist_id: string;
          symbol: string;
          notes: string | null;
          added_at: string;
        };
        Insert: {
          id?: string;
          watchlist_id: string;
          symbol: string;
          notes?: string | null;
          added_at?: string;
        };
        Update: {
          id?: string;
          watchlist_id?: string;
          symbol?: string;
          notes?: string | null;
          added_at?: string;
        };
      };
      analysis_reports: {
        Row: {
          id: string;
          user_id: string;
          symbol: string;
          analysis_type: string;
          summary: string;
          confidence: number;
          signals: unknown;
          time_frame: string | null;
          metadata: unknown | null;
          created_at: string;
        };
        Insert: {
          id?: string;
          user_id: string;
          symbol: string;
          analysis_type: string;
          summary: string;
          confidence: number;
          signals?: unknown;
          time_frame?: string | null;
          metadata?: unknown | null;
          created_at?: string;
        };
        Update: {
          id?: string;
          user_id?: string;
          symbol?: string;
          analysis_type?: string;
          summary?: string;
          confidence?: number;
          signals?: unknown;
          time_frame?: string | null;
          metadata?: unknown | null;
          created_at?: string;
        };
      };
      scan_results: {
        Row: {
          id: string;
          user_id: string;
          symbol: string;
          name: string;
          price: number;
          change: number;
          change_percent: number;
          signal: string;
          confidence: number;
          reason: string;
          scan_config: unknown | null;
          created_at: string;
        };
        Insert: {
          id?: string;
          user_id: string;
          symbol: string;
          name?: string;
          price: number;
          change: number;
          change_percent: number;
          signal: string;
          confidence: number;
          reason: string;
          scan_config?: unknown | null;
          created_at?: string;
        };
        Update: {
          id?: string;
          user_id?: string;
          symbol?: string;
          name?: string;
          price?: number;
          change?: number;
          change_percent?: number;
          signal?: string;
          confidence?: number;
          reason?: string;
          scan_config?: unknown | null;
          created_at?: string;
        };
      };
      user_preferences: {
        Row: {
          id: string;
          user_id: string;
          theme: string;
          default_analysis_type: string;
          notifications_enabled: boolean;
          updated_at: string;
        };
        Insert: {
          id?: string;
          user_id: string;
          theme?: string;
          default_analysis_type?: string;
          notifications_enabled?: boolean;
          updated_at?: string;
        };
        Update: {
          id?: string;
          user_id?: string;
          theme?: string;
          default_analysis_type?: string;
          notifications_enabled?: boolean;
          updated_at?: string;
        };
      };
    };
    Views: Record<string, never>;
    Functions: Record<string, never>;
  };
}
