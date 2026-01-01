import { Edit, useForm } from "@refinedev/antd";
import { Form, Select } from "antd";

export const UserEdit = () => {
  const { formProps, saveButtonProps } = useForm();

  return (
    <Edit saveButtonProps={saveButtonProps}>
      <Form {...formProps} layout="vertical">
        <Form.Item
          label="Tipo de Usuário"
          name="user_type"
          rules={[
            {
              required: true,
            },
          ]}
        >
          <Select>
            <Select.Option value="volunteer">Voluntário</Select.Option>
            <Select.Option value="organization">Organização</Select.Option>
          </Select>
        </Form.Item>
      </Form>
    </Edit>
  );
};

