import { Button } from "@/components/Button";
import { Container } from "@/components/Container";

export default function NotFound() {
  return (
    <Container className="py-24 sm:py-32">
      <h1 className="max-w-2xl text-[clamp(2.25rem,4.5vw+1rem,4rem)] font-extrabold">
        Ye page nahi mila. Koi baat nahi, chillane ki zaroorat nahi.
      </h1>
      <p className="mt-5 max-w-xl text-lg text-mist">Link purana ho sakta hai. Yahan se aage badhiye:</p>
      <div className="mt-8 flex flex-wrap gap-3">
        <Button href="/">Home</Button>
        <Button href="/products" variant="secondary">
          Products dekhein
        </Button>
      </div>
    </Container>
  );
}
