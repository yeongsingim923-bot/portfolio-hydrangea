import Header from "./Header";
import MainVisual from "../sections/MainVisual";
import Projects from "../sections/Projects";
import Contact from "../sections/Contact";

export default function Layout() {

    return (
        <div className="layout">
            <Header />

            <main className="main">
                <MainVisual />
                <Projects />
                <Contact />
            </main>
        </div>
    );
}