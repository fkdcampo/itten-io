import { renderToStaticMarkup } from 'react-dom/server';
import Landing from './pages/landing';
export function render() { return renderToStaticMarkup(<Landing />); }
