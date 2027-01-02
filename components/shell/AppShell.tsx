import type { ReactNode } from "react";
import { APP_ID } from "@/lib/site";
import { LiquidFilter } from "@/components/ui/Liquid";
import Footer from "./Footer";
import PageTransition from "./PageTransition";
import PointerLight from "./PointerLight";
import Sidebar from "./Sidebar";
import TabBar from "./TabBar";
import TopBar from "./TopBar";

/** Frame of every page: side menu, top bar and, on phones, a bottom bar. */
export default function AppShell({ children }: { children: ReactNode }) {
  return (
    <div id={APP_ID} className="ic-app">
      <a href="#content" className="ic-skip">
        Skip to the content
      </a>
      <Sidebar />
      <div className="ic-main">
        <TopBar />
        <PageTransition>{children}</PageTransition>
        <Footer />
      </div>
      <TabBar />
      <PointerLight />
      <LiquidFilter />
    </div>
  );
}
