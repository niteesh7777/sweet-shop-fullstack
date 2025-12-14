import React, { createContext, useContext, useReducer, useEffect } from "react";
import {
  User,
  AuthState,
  getStoredAuth,
  setStoredAuth,
  clearStoredAuth,
} from "../lib/auth";

interface AuthContextType extends AuthState {
  login: (user: User, token: string) => void;
  logout: () => void;
  isAdmin: boolean;
}

type AuthAction =
  | { type: "LOGIN"; payload: { user: User; token: string } }
  | { type: "LOGOUT" };

const authReducer = (state: AuthState, action: AuthAction): AuthState => {
  switch (action.type) {
    case "LOGIN":
      return {
        user: action.payload.user,
        token: action.payload.token,
        isAuthenticated: true,
      };
    case "LOGOUT":
      return {
        user: null,
        token: null,
        isAuthenticated: false,
      };
    default:
      return state;
  }
};

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const [state, dispatch] = useReducer(authReducer, getStoredAuth());

  const login = (user: User, token: string) => {
    setStoredAuth(user, token);
    dispatch({ type: "LOGIN", payload: { user, token } });
  };

  const logout = () => {
    clearStoredAuth();
    dispatch({ type: "LOGOUT" });
  };

  useEffect(() => {
    const storedAuth = getStoredAuth();
    if (storedAuth.isAuthenticated && storedAuth.user && storedAuth.token) {
      dispatch({
        type: "LOGIN",
        payload: { user: storedAuth.user, token: storedAuth.token },
      });
    }
  }, []);

  const value: AuthContextType = {
    ...state,
    login,
    logout,
    isAdmin: state.user?.role === "ADMIN",
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
};
