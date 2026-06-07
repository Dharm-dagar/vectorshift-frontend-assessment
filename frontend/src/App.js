import { PipelineToolbar } from './toolbar';
import { PipelineUI }      from './ui';
import { SubmitButton }    from './submit';
import { ToastContainer }  from './components/Toast';

function App() {
  return (
    <div className="vs-app">
      <PipelineToolbar />
      <main className="vs-main">
        <PipelineUI />
        <SubmitButton />
      </main>
      <ToastContainer />
    </div>
  );
}

export default App;
