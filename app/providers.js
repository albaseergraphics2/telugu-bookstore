"use client";
import { Provider } from "react-redux";
import { store } from "@/redux/store";
import AuthInitializer from "@/components/auth/AuthInitializer";
import { LanguageProvider } from "@/context/LanguageContext";

export default function Providers({ children }) {
  return (
    <Provider store={store}>
      <LanguageProvider>
        <AuthInitializer>
          {children}
        </AuthInitializer>
      </LanguageProvider>
    </Provider>
  );
}