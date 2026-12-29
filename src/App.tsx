import Intro from "./sections/Intro";
import Layout from "./components/Layout";
import useFullPage from "./hooks/UseFullPage";

export default function App() {
    useFullPage();

    return (
        <>
        <Intro />
        <Layout />
        </>
    );
}