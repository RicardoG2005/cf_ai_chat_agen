/// <reference types="@cloudflare/workers-types" />
declare namespace Cloudflare {
  interface GlobalProps {
    mainModule: typeof import("./src/server");
    durableNamespaces: "Chat";
  }
  interface Env {
    Chat: DurableObjectNamespace;
    AI: Ai;
  }
}
interface Env extends Cloudflare.Env {}
