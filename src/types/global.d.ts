

declare module '@userback/widget' {
  interface UserbackOptions {
    launcher?: boolean;
    screenshot?: boolean;
    button_text?: string;
    button_style?: string;
    position?: string;
    user_data?: {
      id: string;
      info: {
        name?: string;
        email?: string;
      };
    };
    [key: string]: any;
  }

  interface UserbackWidget {
    open: (type: 'general' | 'bug' | 'feature_request', mode: 'screenshot' | 'video' | 'form') => void;
    show: () => void;
    hide: () => void;
  }

  function Userback(accessToken: string, options?: UserbackOptions): Promise<UserbackWidget>;
  export default Userback;
}

export {};