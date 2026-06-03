import '../styles/menubar.scss';

function MenuBar({ onRun, isRunning }) {
    return (
        <header className="menubar">
            <div className="menubar__brand">Koda</div>
            <button
                type="button"
                className="menubar__run-button"
                onClick={onRun}
                disabled={isRunning}
            >
                {isRunning ? 'Running...' : 'Run'}
            </button>
        </header>
    );
}

export default MenuBar;