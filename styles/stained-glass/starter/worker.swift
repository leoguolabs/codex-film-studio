// WebKit supplies a local, GPU-backed canvas for batch rendering on macOS.
import AppKit
import WebKit
let app = NSApplication.shared
app.setActivationPolicy(.accessory)
let view = WKWebView(frame: NSRect(x:0,y:0,width:1280,height:720))
let window = NSWindow(contentRect:view.frame,styleMask:.borderless,backing:.buffered,defer:false)
window.contentView = view
window.alphaValue = 0.01
window.orderBack(nil)
view.load(URLRequest(url:URL(string:CommandLine.arguments[1])!))
app.run()
