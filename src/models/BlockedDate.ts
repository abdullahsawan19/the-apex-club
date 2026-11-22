import { DEFAULT_SESSION_SLOTS } from "@/lib/schedule";
import mongoose, {
  Schema,
  type Document,
  type Model,
  type Types,
} from "mongoose";

export { DEFAULT_SESSION_SLOTS };

export interface IBlockedDate extends Document {
  date: string;
  reason: string;
  car?: Types.ObjectId | null;
  slots: string[];
  createdAt: Date;
  updatedAt: Date;
}

const BlockedDateSchema = new Schema<IBlockedDate>(
  {
    date: {
      type: String,
      required: true,
      trim: true,
      index: true,
    },
    reason: {
      type: String,
      required: true,
      trim: true,
    },
    car: {
      type: Schema.Types.ObjectId,
      ref: "Car",
      default: null,
      index: true,
    },
    slots: {
      type: [String],
      default: [],
    },
  },
  {
    timestamps: true,
  },
);

BlockedDateSchema.index({ date: 1, car: 1 });

const BlockedDate: Model<IBlockedDate> =
  mongoose.models.BlockedDate ||
  mongoose.model<IBlockedDate>("BlockedDate", BlockedDateSchema);

export default BlockedDate;
