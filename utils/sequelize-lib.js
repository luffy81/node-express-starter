import { v7 as uuidv7 } from "uuid";

class UUIDv7DataType {
    generate() {
        return uuidv7();
    }
}

export const UUIDv7 = new UUIDv7DataType();