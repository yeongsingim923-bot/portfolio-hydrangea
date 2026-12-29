import "../css/components/Header.css";

function Header() {

    return(
        <header className="header">
            <div className="inner header-inner">

                <h1 className="logo">
                    <a href="#intro">S.</a>
                </h1>
                
                <nav className="gnb">
                    <ul>
                        <li><a href="#about">About</a></li>
                        <li><a href="#projects">Projects</a></li>
                        <li><a href="#contact">Contact</a></li>
                    </ul>
                </nav>
            </div>
        </header>
    )
}

export default Header