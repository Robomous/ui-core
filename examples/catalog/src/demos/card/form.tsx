import {
  Button,
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
  Field,
  FieldGroup,
  FieldLabel,
  Input,
} from "@robomous/ui-core";

/** The footer's top rule sets the actions apart from the fields. */
export default function Form() {
  return (
    <Card className="w-full max-w-sm">
      <CardHeader>
        <CardTitle>Edit profile</CardTitle>
        <CardDescription>Change how your name appears to others.</CardDescription>
      </CardHeader>
      <form className="flex flex-col gap-(--card-spacing)">
        <CardContent>
          <FieldGroup>
            <Field>
              <FieldLabel htmlFor="card-name">Name</FieldLabel>
              <Input id="card-name" defaultValue="Alex Morgan" />
            </Field>
            <Field>
              <FieldLabel htmlFor="card-email">Email</FieldLabel>
              <Input id="card-email" type="email" placeholder="name@example.com" />
            </Field>
          </FieldGroup>
        </CardContent>
        <CardFooter className="justify-end gap-2 border-t">
          <Button type="button" variant="ghost">
            Cancel
          </Button>
          <Button type="submit">Save</Button>
        </CardFooter>
      </form>
    </Card>
  );
}
