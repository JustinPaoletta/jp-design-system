import {
  AngularNodeAppEngine,
  createNodeRequestHandler,
  isMainModule,
} from '@angular/ssr/node';
import { readFile } from 'node:fs/promises';
import { createServer, type RequestListener } from 'node:http';

const angular = new AngularNodeAppEngine({ allowedHosts: ['127.0.0.1'] });
const assetTypes = {
  css: 'text/css',
  js: 'text/javascript',
  svg: 'image/svg+xml',
  woff2: 'font/woff2',
};

const request: RequestListener = async (req, res) => {
  try {
    const pathname = new URL(req.url ?? '/', 'http://127.0.0.1').pathname;
    const asset = /^\/(?:media\/)?[\w.-]+\.(css|js|svg|woff2)$/.exec(pathname);
    if (asset) {
      const type = asset[1] as keyof typeof assetTypes;
      const file = new URL(`../browser${pathname}`, import.meta.url);
      const content = await readFile(file);
      res.writeHead(200, { 'Content-Type': assetTypes[type] }).end(content);
      return;
    }

    const response = await angular.handle(req);
    if (!response) {
      res.writeHead(404).end();
      return;
    }

    const html = await response.text();
    res
      .writeHead(response.status, Object.fromEntries(response.headers))
      .end(html);
  } catch (error) {
    console.error(error);
    res.writeHead(500).end();
  }
};

if (isMainModule(import.meta.url)) {
  const server = createServer(request);
  server.listen(0, '127.0.0.1', () => {
    const address = server.address();
    if (address && typeof address !== 'string')
      console.log(`JP_SSR_PORT=${address.port}`);
  });
}

export const reqHandler = createNodeRequestHandler(request);
