import mongoose, {
  Schema,
  type Document,
  type Model,
  type Types,
} from "mongoose";

export type BookingStatus = "Pending" | "Confirmed" | "Completed" | "Cancelled";

export interface IBooking extends Document {
  car: Types.ObjectId;
  customerName: string;
  customerEmail: string;
  sessionDate: string;
  sessionSlot: string;
  totalPrice: number;
  status: BookingStatus;
  createdAt: Date;
  updatedAt: Date;
}

const BookingSchema = new Schema<IBooking>(
  {
    car: {
      type: Schema.Types.ObjectId,
      ref: "Car",
      required: true,
      index: true,
    },
    customerName: {
      type: String,
      required: true,
      trim: true,
    },
    customerEmail: {
      type: String,
      required: true,
      trim: true,
      lowercase: true,
    },
    sessionDate: {
      type: String,
      required: true,
      index: true,
    },
    sessionSlot: {
      type: String,
      required: true,
      trim: true,
    },
    totalPrice: {
      type: Number,
      required: true,
      min: 0,
    },
    status: {
      type: String,
      enum: ["Pending", "Confirmed", "Completed", "Cancelled"],
      default: "Pending",
      index: true,
    },
  },
  {
    timestamps: true,
  },
);

BookingSchema.index(
  { sessionDate: 1, sessionSlot: 1 },
  {
    unique: true,
    partialFilterExpression: {
      status: { $in: ["Pending", "Confirmed", "Completed"] },
    },
  },
);

const Booking: Model<IBooking> =
  mongoose.models.Booking || mongoose.model<IBooking>("Booking", BookingSchema);

export default Booking;
