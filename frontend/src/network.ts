
class NetworkManagerClass {
  private listeners: ((status: boolean) => void)[] = [];
  private _isOnline = navigator.onLine;

  constructor() {
    window.addEventListener("online", () => this.setOnline(true));
    window.addEventListener("offline", () => this.setOnline(false));
  }

  isOnline() {
    return this._isOnline;
  }

  subscribe(callback: (status: boolean) => void) {
    this.listeners.push(callback);
    callback(this._isOnline);
    return () => {
      this.listeners = this.listeners.filter(l => l !== callback);
    };
  }

  private setOnline(online: boolean) {
    this._isOnline = online;
    console.log("------>>>", online ? "Online" : "Offline");
    this.listeners.forEach(l => l(online));
  }

}

export const NetworkManager = new NetworkManagerClass();
export default NetworkManager;