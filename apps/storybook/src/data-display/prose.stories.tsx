import { Lozenge, Prose, SectionMessage } from "@vera-ui/react";
import preview from "../../.storybook/preview";

const meta = preview.meta({
  title: "Data Display/Prose",
  component: Prose,
  parameters: { layout: "padded" },
  args: {
    children: (
      <>
        <h2>Working From Home</h2>
        <p>
          You can work from home for up to <strong>two days a week</strong>. Agree on the days with
          your line manager first, and keep them the same each week so the team knows when to find
          you. The full rules are in the <a href="#handbook">staff handbook</a>.
        </p>
        <h3>Before You Start</h3>
        <ul>
          <li>Ask your line manager in the app.</li>
          <li>
            Check your internet speed:
            <ul>
              <li>20 Mbps for calls</li>
              <li>50 Mbps for design work</li>
            </ul>
          </li>
          <li>
            Turn on the company VPN with <code>vera connect</code>.
          </li>
        </ul>
        <h3>What We Pay For</h3>
        <table>
          <thead>
            <tr>
              <th>Item</th>
              <th>Limit</th>
              <th>How Often</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td>Internet</td>
              <td>$60</td>
              <td>Each month</td>
            </tr>
            <tr>
              <td>Desk and chair</td>
              <td>$450</td>
              <td>Once</td>
            </tr>
          </tbody>
        </table>
        <SectionMessage tone="info" title="Vera Parts Keep Their Look">
          This message and this <Lozenge tone="success">Lozenge</Lozenge> are not changed by the
          text around them.
        </SectionMessage>
        <blockquote>We care about the work you do, not the chair you do it from.</blockquote>
        <ol>
          <li>Fill in the form.</li>
          <li>Your manager approves it.</li>
          <li>You get an email with your start date.</li>
        </ol>
      </>
    ),
  },
});

export const Default = meta.story({});
export const Small = meta.story({ args: { size: "sm" } });
