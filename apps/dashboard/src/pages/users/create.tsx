import { Create, useForm } from "@refinedev/antd";
import { Form, Input, Select } from "antd";

export const UserCreate = () => {
  const { formProps, saveButtonProps } = useForm();

  return (
    <Create saveButtonProps={saveButtonProps}>
      <Form {...formProps} layout="vertical">
        <Form.Item
          label="Tipo de Usuario"
          name="user_type"
          rules={[
            {
              required: true,
            },
          ]}
        >
          <Select>
            <Select.Option value="volunteer">Voluntario</Select.Option>
            <Select.Option value="organization">Organización</Select.Option>
          </Select>
        </Form.Item>
      </Form>
    </Create>
  );
};

