import { useRef, useMemo, useState, useEffect } from "react";
import { Editor } from "@monaco-editor/react";
import { MonacoBinding } from "y-monaco";
import * as Y from "yjs";
import { SocketIOProvider } from "y-socket.io";

const App = () => {
    const editorRef = useRef(null);

    const [username, setUsername] = useState(() => {
        return (
            new URLSearchParams(window.location.search).get("username") || ""
        );
    });
    const[users, setUsers] = useState([]);

    const [editorReady, setEditorReady] = useState(false);

    const ydoc = useMemo(() => new Y.Doc(), []);
    const yText = useMemo(() => ydoc.getText("monaco"), [ydoc]);

    const handleMount = (editor) => {
        editorRef.current = editor;
        setEditorReady(true);
    };

    useEffect(() => {
        if (!username || !editorReady || !editorRef.current) return;

        const provider = new SocketIOProvider(
            "http://localhost:3000",
            "monaco",
            ydoc,
            {
                autoConnect: true,
            },
        );

        provider.awareness.setLocalStateField("user", {
            username,
        })

        provider.awareness.on("change", () => {
            const states = Array.from(provider.awareness.getStates().values());
            setUsers(states.map((state) => state.user).filter(user=>Boolean(user.username)));
        }); 

        provider.awareness.setLocalStateField("user", {
            username,
        });

        const binding = new MonacoBinding(
            yText,
            editorRef.current.getModel(),
            new Set([editorRef.current]),
            provider.awareness,
        );

        return () => {
            binding.destroy();
            provider.disconnect();
        };
    }, [username, editorReady, ydoc, yText]);

    useEffect(() => {
        return () => {
            ydoc.destroy();
        };
    }, [ydoc]);

    const handleJoin = (e) => {
        e.preventDefault();

        const name = e.target.username.value.trim();

        if (!name) return;

        setUsername(name);
        window.history.pushState({}, "", `?username=${name}`);
    };

    if (!username) {
        return (
            <div className="h-screen w-full bg-gray-950 flex items-center justify-center">
                <form
                    onSubmit={handleJoin}
                    className="bg-white p-8 rounded-lg shadow-lg w-80"
                >
                    <h1 className="text-2xl font-bold mb-4 text-center">
                        Enter Username
                    </h1>

                    <input
                        type="text"
                        name="username"
                        placeholder="Username"
                        className="border border-gray-300 p-2 rounded-lg w-full"
                        required
                    />

                    <button
                        type="submit"
                        className="bg-blue-500 hover:bg-blue-600 text-white p-2 rounded-lg mt-4 w-full"
                    >
                        Join
                    </button>
                </form>
            </div>
        );
    }

    return (
        <main className="h-screen w-full bg-gray-950 flex gap-4 p-4">
            <aside className="h-full w-1/4 bg-white rounded-lg p-4">
                <h2 className="text-xl font-semibold mb-2">User</h2>
                <p>{username}</p>
            </aside>

            <section className="h-full w-3/4 bg-neutral-800 rounded-lg overflow-hidden">
                <Editor
                    height="100%"
                    language="javascript"
                    theme="vs-dark"
                    defaultValue="// Write your code here"
                    onMount={handleMount}
                />
            </section>
        </main>
    );
};

export default App;
