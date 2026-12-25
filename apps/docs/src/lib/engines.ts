import { configureScanner } from "@vera-ui/barcodes";
import { configureRive } from "@vera-ui/rive";
import readerFile from "../../../../packages/barcodes/node_modules/zxing-wasm/dist/reader/zxing_reader.wasm?url";
import engineFile from "../../../../packages/rive/node_modules/@rive-app/canvas-lite/rive.wasm?url";

// The code scanner and the animations each need one file that isn't JavaScript. This website serves
// both itself, so its examples load nothing from anywhere else.
configureScanner({ readerFile });
configureRive({ engineFile });
